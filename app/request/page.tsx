import type { Metadata } from "next"
import Link from "next/link"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { Breadcrumbs } from "@/components/site/breadcrumbs"
import { BrandMark } from "@/components/site/brand-mark"
import { PlanRequestFlow } from "@/components/plan-request-flow"
import { accessLabel, getPlanCollection, shortDescription } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Request a plan",
  description:
    "Request a plan from the Chef Temmie collection. No checkout — just your name, your email and the plan you would like.",
}

export default async function RequestPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>
}) {
  const { plan: requestedPlan } = await searchParams
  const { plans, status } = await getPlanCollection()

  const options = plans.map((plan) => ({
    slug: plan.slug,
    name: plan.title,
    summary: shortDescription(plan.description, 220),
    access: accessLabel(plan),
  }))

  const initialPlan = options.find((option) => option.slug === requestedPlan)?.slug ?? options[0]?.slug

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-line bg-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile opacity-40" />
          <div className="shell relative pt-8 pb-12 lg:pt-10 lg:pb-16">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Request a plan" }]} />

            <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className="eyebrow text-terracotta">Plan request</p>
                </div>
                <h1 className="mt-6 text-[clamp(2.6rem,5.6vw,4.3rem)] leading-[0.99]">
                  Request your plan.
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="max-w-sm text-[0.98rem] leading-[1.7] text-muted-ink">
                  Tell us a little about you. We will email you the next step, and your plan will be
                  waiting in your library once you verify.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="shell py-12 lg:py-16">
            {status === "error" ? (
              <RequestUnavailable
                title="We cannot load the plans right now."
                body="The collection is published from the studio and is temporarily unreachable. Try again in a moment."
                primary={{ href: "/request", label: "Try again" }}
              />
            ) : !initialPlan || options.length === 0 ? (
              <RequestUnavailable
                title="There is nothing to request just yet."
                body="Plans appear here as soon as they are published. Check back shortly, or say hello and we will let you know when the next one lands."
                primary={{ href: "/contact", label: "Say hello" }}
              />
            ) : (
              <PlanRequestFlow plans={options} defaultPlan={initialPlan} />
            )}
          </div>
        </section>
      </main>

      <SiteFooter plans={plans.map((plan) => ({ slug: plan.slug, title: plan.title }))} />
    </div>
  )
}

function RequestUnavailable({
  title,
  body,
  primary,
}: {
  title: string
  body: string
  primary: { href: string; label: string }
}) {
  return (
    <div className="grid border border-line bg-ivory lg:grid-cols-12">
      <div className="relative min-h-[220px] overflow-hidden border-b border-line lg:col-span-5 lg:border-b-0 lg:border-r">
        <div
          aria-hidden
          className="arch absolute -bottom-20 left-1/2 h-[300px] w-[220px] -translate-x-1/2 border border-terracotta/40"
        />
        <div className="relative flex h-full flex-col justify-between p-7">
          <BrandMark className="h-6 w-6" />
          <p className="font-heading text-[1.9rem] leading-[1.05] text-brand-navy">Chef Temmie</p>
        </div>
      </div>
      <div className="p-7 sm:p-10 lg:col-span-7">
        <p className="index-mark">Requests paused</p>
        <h2 className="mt-5 max-w-md text-[1.9rem] leading-[1.1] sm:text-[2.2rem]">{title}</h2>
        <p className="mt-3 max-w-md text-[0.94rem] leading-[1.7] text-muted-ink">{body}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={primary.href} className="btn btn-primary">
            {primary.label}
          </Link>
          <Link href="/plans" className="btn btn-outline">
            Back to plans
          </Link>
        </div>
      </div>
    </div>
  )
}
