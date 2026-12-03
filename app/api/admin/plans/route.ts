import { NextResponse } from "next/server"
import { asc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"
import { getAdminEmail } from "@/lib/session"
import { adminPlanSchema } from "@/lib/validation"

export const dynamic = "force-dynamic"

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  )
}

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
        description: products.description,
        price: products.price,
        currency: products.currency,
        imageUrl: products.imageUrl,
        fileUrl: products.fileUrl,
        isActive: products.isActive,
        welcomeEmailEnabled: products.welcomeEmailEnabled,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .orderBy(asc(products.id))

    return NextResponse.json({ products: rows })
  } catch (err) {
    console.log("[v0] admin/plans GET error:", err)
    return NextResponse.json({ error: "Could not load plans." }, { status: 500 })
  }
}

export async function POST(req: Request) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const parsed = adminPlanSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    )
  }

  const { id: _id, ...values } = parsed.data

  try {
    const [created] = await db
      .insert(products)
      .values({
        title: values.title,
        slug: values.slug,
        description: values.description || null,
        price: values.price,
        currency: values.currency,
        imageUrl: values.imageUrl || null,
        fileUrl: values.fileUrl || null,
        isActive: values.isActive,
      })
      .returning()

    return NextResponse.json({ success: true, product: created }, { status: 201 })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json(
        { error: "That slug is already used by another plan." },
        { status: 409 },
      )
    }
    console.log("[v0] admin/plans POST error:", err)
    return NextResponse.json({ error: "Could not create this plan." }, { status: 500 })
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

  const parsed = adminPlanSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    )
  }

  const { id, ...values } = parsed.data
  if (!id) {
    return NextResponse.json({ error: "Choose a plan to update." }, { status: 400 })
  }

  try {
    const [updated] = await db
      .update(products)
      .set({
        title: values.title,
        slug: values.slug,
        description: values.description || null,
        price: values.price,
        currency: values.currency,
        imageUrl: values.imageUrl || null,
        fileUrl: values.fileUrl || null,
        isActive: values.isActive,
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))
      .returning()

    if (!updated) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 })
    }

    return NextResponse.json({ success: true, product: updated })
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json(
        { error: "That slug is already used by another plan." },
        { status: 409 },
      )
    }
    console.log("[v0] admin/plans PUT error:", err)
    return NextResponse.json({ error: "Could not save this plan." }, { status: 500 })
  }
}
