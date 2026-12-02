import { NextResponse } from "next/server"
import { eq, and } from "drizzle-orm"
import { db } from "@/lib/db"
import { appUsers, subscribers, purchases, products } from "@/lib/db/schema"
import { checkoutSchema } from "@/lib/validation"
import { sendEmail, purchaseConfirmationEmail } from "@/lib/email"
import { renderWelcomeEmail } from "@/lib/welcome-email"

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    )
  }

  const { fullName, email, sourcePlatform, planSlug, productId } = parsed.data

  try {
    // The products table is the source of truth; no catalogue is declared here.
    let product
    if (planSlug) {
      ;[product] = await db
        .select()
        .from(products)
        .where(eq(products.slug, planSlug))
        .limit(1)
    } else if (productId) {
      ;[product] = await db.select().from(products).where(eq(products.id, productId)).limit(1)
    }

    if (!product || !product.isActive) {
      return NextResponse.json({ error: "This plan is not available right now." }, { status: 404 })
    }

    // Upsert user
    let [user] = await db.select().from(appUsers).where(eq(appUsers.email, email)).limit(1)
    if (!user) {
      ;[user] = await db.insert(appUsers).values({ fullName, email }).returning()
    } else {
      ;[user] = await db
        .update(appUsers)
        .set({ fullName, updatedAt: new Date() })
        .where(eq(appUsers.id, user.id))
        .returning()
    }

    // Upsert subscriber
    const [existingSub] = await db
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, email))
      .limit(1)
    if (!existingSub) {
      await db.insert(subscribers).values({ userId: user.id, email, sourcePlatform, status: "active" })
    } else {
      await db
        .update(subscribers)
        .set({ sourcePlatform, status: "active", userId: user.id, updatedAt: new Date() })
        .where(eq(subscribers.id, existingSub.id))
    }

    // Grant access (the product is free to request; no payment step exists)
    const isFree = product.price === 0
    const [existingPurchase] = await db
      .select()
      .from(purchases)
      .where(and(eq(purchases.email, email), eq(purchases.productId, product.id)))
      .limit(1)

    let grantedNow = false
    if (!existingPurchase) {
      await db.insert(purchases).values({
        userId: user.id,
        productId: product.id,
        email,
        amount: product.price,
        currency: product.currency,
        status: isFree ? "completed" : "pending",
      })
      grantedNow = true
    } else if (isFree && existingPurchase.status !== "completed") {
      await db
        .update(purchases)
        .set({ status: "completed", updatedAt: new Date() })
        .where(eq(purchases.id, existingPurchase.id))
      grantedNow = true
    }

    // A plan can carry its own transactional welcome email, authored in the
    // admin studio. It replaces the generic confirmation on first access.
    const origin = new URL(req.url).origin
    const purchaseLink = `${origin}/purchases`
    const welcomeSubject = product.welcomeEmailSubject?.trim()
    const welcomeHtml = product.welcomeEmailHtml?.trim()
    if (grantedNow && product.welcomeEmailEnabled && welcomeSubject && welcomeHtml) {
      const rendered = renderWelcomeEmail({
        subject: welcomeSubject,
        html: welcomeHtml,
        vars: {
          firstName: fullName.trim().split(/\s+/)[0] || "there",
          planName: product.title,
          email,
          accessLink: purchaseLink,
        },
      })
      await sendEmail({
        to: email,
        subject: rendered.subject,
        html: rendered.html,
        type: "welcome_email",
        metadata: { productId: product.id, planSlug: product.slug },
      })
    } else {
      const tpl = purchaseConfirmationEmail(fullName, purchaseLink, product.title)
      await sendEmail({ to: email, subject: tpl.subject, html: tpl.html, type: "purchase_confirmation" })
    }

    return NextResponse.json({ success: true, free: isFree, plan: product.slug })
  } catch (err) {
    console.log("[v0] checkout error:", err)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
