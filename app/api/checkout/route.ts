import { NextResponse } from "next/server"
import { eq, and, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { appUsers, subscribers, purchases, products, emailLogs } from "@/lib/db/schema"
import { checkoutSchema } from "@/lib/validation"
import { sendEmail, purchaseConfirmationEmail } from "@/lib/email"
import { renderWelcomeEmail } from "@/lib/welcome-email"

type Product = typeof products.$inferSelect

function hasWelcomeEmail(product: Product) {
  return Boolean(
    product.welcomeEmailEnabled &&
      product.welcomeEmailSubject?.trim() &&
      product.welcomeEmailHtml?.trim(),
  )
}

async function deliverWelcomeEmail({
  product,
  firstName,
  email,
  purchaseLink,
}: {
  product: Product
  firstName: string
  email: string
  purchaseLink: string
}) {
  const subject = product.welcomeEmailSubject?.trim()
  const html = product.welcomeEmailHtml?.trim()
  if (!subject || !html) return false

  const rendered = renderWelcomeEmail({
    subject,
    html,
    vars: {
      firstName,
      planName: product.title,
      email,
      accessLink: purchaseLink,
    },
  })

  const result = await sendEmail({
    to: email,
    subject: rendered.subject,
    html: rendered.html,
    type: "welcome_email",
    metadata: { productId: product.id, planSlug: product.slug },
  })

  return result.status === "sent"
}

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

    const isFree = product.price === 0
    const firstName = fullName.trim().split(/\s+/)[0] || "there"
    const purchaseLink = `${new URL(req.url).origin}/purchases`

    // One grant per plan per email. A repeat request must not read as a second
    // sale, must not create another grant, and must not re-send a welcome email
    // that already went out.
    const [existingPurchase] = await db
      .select()
      .from(purchases)
      .where(and(eq(purchases.email, email), eq(purchases.productId, product.id)))
      .limit(1)

    if (existingPurchase?.status === "completed") {
      // The plan is already theirs. The only thing a repeat request may still
      // do is deliver a welcome email whose first attempt never succeeded
      // (a provider failure, for example), so a retry is not a dead end.
      let welcomeResent = false
      if (hasWelcomeEmail(product)) {
        const [delivered] = await db
          .select({ id: emailLogs.id })
          .from(emailLogs)
          .where(
            and(
              eq(emailLogs.email, email),
              eq(emailLogs.type, "welcome_email"),
              eq(emailLogs.status, "sent"),
              sql`${emailLogs.metadata}->>'productId' = ${String(product.id)}`,
            ),
          )
          .limit(1)

        if (!delivered) {
          welcomeResent = await deliverWelcomeEmail({
            product,
            firstName,
            email,
            purchaseLink,
          })
        }
      }

      return NextResponse.json(
        {
          error: welcomeResent
            ? `You already have access to ${product.title}. We re-sent the welcome email to ${email}.`
            : `You already have access to ${product.title}. Open your library to see it.`,
          alreadyGranted: true,
          welcomeResent,
          plan: product.slug,
        },
        { status: 409 },
      )
    }

    if (existingPurchase && !isFree) {
      return NextResponse.json(
        {
          error: `Your request for ${product.title} is already pending.`,
          alreadyGranted: false,
          plan: product.slug,
        },
        { status: 409 },
      )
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
    let grantedNow = false
    if (!existingPurchase) {
      const [created] = await db
        .insert(purchases)
        .values({
          userId: user.id,
          productId: product.id,
          email,
          amount: product.price,
          currency: product.currency,
          status: isFree ? "completed" : "pending",
        })
        .onConflictDoNothing()
        .returning()

      // Lost a race with a concurrent request for the same plan.
      if (!created) {
        return NextResponse.json(
          {
            error: `You already have access to ${product.title}. Open your library to see it.`,
            alreadyGranted: true,
            plan: product.slug,
          },
          { status: 409 },
        )
      }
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
    if (grantedNow && hasWelcomeEmail(product)) {
      await deliverWelcomeEmail({ product, firstName, email, purchaseLink })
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
