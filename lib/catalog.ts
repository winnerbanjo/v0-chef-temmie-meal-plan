import { cache } from "react"
import { asc, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { products } from "@/lib/db/schema"

/**
 * The products table is the single source of truth for the storefront.
 * No plan names, descriptions, prices or images are declared in the frontend.
 *
 * Schema note: the current products table has no benefits, features, FAQ or
 * preview-gallery fields. Those sections are therefore intentionally absent
 * rather than hardcoded; see the handover notes for the data-model gap.
 */
export type Plan = {
  id: number
  title: string
  slug: string
  description: string | null
  price: number
  currency: string
  imageUrl: string | null
  fileUrl: string | null
}

export type PlanCollection = {
  plans: Plan[]
  status: "ok" | "empty" | "error"
}

export const getPlanCollection = cache(async (): Promise<PlanCollection> => {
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
      })
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.id))

    return { plans: rows, status: rows.length > 0 ? "ok" : "empty" }
  } catch (error) {
    console.error("[catalog] Could not load active plans:", error)
    return { plans: [], status: "error" }
  }
})

export const getPlanBySlug = cache(async (slug: string) => {
  const collection = await getPlanCollection()
  return {
    ...collection,
    plan: collection.plans.find((plan) => plan.slug === slug) ?? null,
  }
})

/** Access copy derived from the record, never a frontend price. */
export function accessLabel(plan: Pick<Plan, "price">) {
  return plan.price === 0
    ? "Free to request · Email-verified access"
    : "Request by email · Email-verified access"
}

/** Seasonal plans get the Christmas accent treatment on the storefront. */
export function isFestivePlan(slug: string) {
  return slug.includes("christmas") || slug.includes("shopping-list")
}

export function descriptionParagraphs(description: string | null) {
  if (!description) return []
  return description
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export function shortDescription(description: string | null, limit = 190) {
  if (!description) return ""
  const first = descriptionParagraphs(description)[0] ?? ""
  return first.length > limit ? `${first.slice(0, limit).trimEnd()}…` : first
}

export function planIndex(index: number) {
  return String(index + 1).padStart(2, "0")
}
