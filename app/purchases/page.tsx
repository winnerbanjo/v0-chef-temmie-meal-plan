import type { Metadata } from "next"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { PurchasesAccess } from "@/components/purchases-access"
import { getPlanCollection } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My plans",
  description: "Open the Chef Temmie plans linked to your email with a one-time code.",
  robots: { index: false, follow: false },
}

export default async function PurchasesPage() {
  const { plans } = await getPlanCollection()

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />
      <PurchasesAccess />
      <SiteFooter plans={plans.map((plan) => ({ slug: plan.slug, title: plan.title }))} />
    </div>
  )
}
