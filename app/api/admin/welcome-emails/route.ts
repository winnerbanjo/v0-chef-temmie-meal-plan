import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { getAdminEmail } from "@/lib/session"
import { welcomeEmailSchema } from "@/lib/validation"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const rows = await db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        isActive: products.isActive,
        welcomeEmailEnabled: products.welcomeEmailEnabled,
        welcomeEmailSubject: products.welcomeEmailSubject,
        welcomeEmailHtml: products.welcomeEmailHtml,
      })
      .from(products)
      .orderBy(products.id)

    return NextResponse.json({ products: rows })
  } catch (err) {
    console.log("[v0] admin/welcome-emails GET error:", err)
    return NextResponse.json({ error: "Could not load welcome emails." }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const parsed = welcomeEmailSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    )
  }

  const { productId, subject, html, enabled } = parsed.data

  try {
    const [updated] = await db
      .update(products)
      .set({
        welcomeEmailEnabled: enabled,
        welcomeEmailSubject: subject.length ? subject : null,
        welcomeEmailHtml: html.trim().length ? html : null,
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId))
      .returning({ id: products.id, title: products.title })

    if (!updated) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 })
    }

    return NextResponse.json({ success: true, product: updated })
  } catch (err) {
    console.log("[v0] admin/welcome-emails PUT error:", err)
    return NextResponse.json({ error: "Could not save this email." }, { status: 500 })
  }
}
