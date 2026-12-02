import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { Breadcrumbs } from "@/components/site/breadcrumbs"
import { BrandMark } from "@/components/site/brand-mark"
import { ProductPanel, ProductPanelSkeleton } from "@/components/site/product-panel"
import { SectionHeading } from "@/components/site/section-heading"
import { getPlanCollection } from "@/lib/catalog"
import { REQUEST_STEPS } from "@/lib/brand"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Our Plans",
  description:
    "The live Chef Temmie collection: every available meal plan and shopping guide, requested by email and kept in one library.",
}

export default function PlansPage() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-line bg-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile opacity-50" />
          <div className="shell relative pt-8 pb-14 lg:pt-10 lg:pb-20">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Our Plans" }]} />

            <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className="eyebrow text-terracotta">The collection</p>
                </div>
                <h1 className="mt-6 text-[clamp(2.7rem,6vw,4.6rem)] leading-[0.99]">
                  Plans for the week{" "}
                  <span className="italic text-brand-blue">you actually have.</span>
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="lead max-w-sm">
                  Every plan here is published from the studio. Request what you need, verify your
                  email, and it joins the rest of your library.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="shell py-14 lg:py-20">
            <Suspense fallback={<PlansSkeleton />}>
              <PlanList />
            </Suspense>
          </div>
        </section>

        <section className="border-b border-line bg-ivory">
          <div className="shell py-16 lg:py-24">
            <SectionHeading
              eyebrow="How it works"
              title="Requested in a minute. Used all week."
              description="No accounts to create, no payment details to enter. Just a plan, an email and a code."
            />

            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {REQUEST_STEPS.map((step, i) => (
                <div key={step.title} className="border-t border-brand-navy/15 pt-5">
                  <p className="index-mark">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-5 text-[1.4rem] leading-[1.15]">{step.title}</h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.7] text-muted-ink">{step.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/request" className="btn btn-primary">
                Request a plan
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/purchases" className="btn btn-outline">
                Open my plans
              </Link>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-brand-navy">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-60" />
          <div className="shell relative grid gap-8 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
            <div className="lg:col-span-8">
              <p className="eyebrow text-ochre">A note on access</p>
              <h2 className="mt-5 text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.06] text-ivory">
                Everything lives in one library.
              </h2>
              <p className="mt-4 max-w-xl text-[0.98rem] leading-[1.7] text-ivory/75">
                Request a plan, verify your email, and every plan you own appears together. No app to
                install, no password to remember.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link href="/purchases" className="btn btn-light w-full lg:w-auto">
                Open my plans
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Suspense fallback={<SiteFooter />}>
        <FooterWithPlans />
      </Suspense>
    </div>
  )
}

async function PlanList() {
  const { plans, status } = await getPlanCollection()

  if (status === "error") {
    return (
      <Notice
        kicker="Temporarily unavailable"
        title="The collection could not be loaded."
        body="The studio is still publishing plans, but we cannot reach them right now. Try again in a moment."
        primary={{ href: "/plans", label: "Try again" }}
        secondary={{ href: "/contact", label: "Contact" }}
      />
    )
  }

  if (status === "empty" || plans.length === 0) {
    return (
      <Notice
        kicker="No plans published"
        title="The next plan is still in the kitchen."
        body="Nothing is shown here until it is genuinely available. New plans appear automatically when they are published from the studio."
        primary={{ href: "/contact", label: "Say hello" }}
        secondary={{ href: "/", label: "Back home" }}
      />
    )
  }

  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-12">
      {plans.map((plan, i) => (
        <ProductPanel
          key={plan.id}
          plan={plan}
          index={i}
          aspect={i % 2 === 0 ? "4 / 3" : "4 / 5"}
          priority={i === 0}
          className={i % 2 === 1 ? "lg:mt-20" : undefined}
        />
      ))}
    </div>
  )
}

function Notice({
  kicker,
  title,
  body,
  primary,
  secondary,
}: {
  kicker: string
  title: string
  body: string
  primary: { href: string; label: string }
  secondary?: { href: string; label: string }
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
        <p className="index-mark">{kicker}</p>
        <h2 className="mt-5 max-w-md text-[1.9rem] leading-[1.1] sm:text-[2.2rem]">{title}</h2>
        <p className="mt-3 max-w-md text-[0.94rem] leading-[1.7] text-muted-ink">{body}</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href={primary.href} className="btn btn-primary">
            {primary.label}
          </Link>
          {secondary ? (
            <Link href={secondary.href} className="btn btn-outline">
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function PlansSkeleton() {
  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-12" aria-hidden>
      <ProductPanelSkeleton />
      <ProductPanelSkeleton className="lg:mt-20" />
    </div>
  )
}

async function FooterWithPlans() {
  const { plans } = await getPlanCollection()
  return <SiteFooter plans={plans.map((plan) => ({ slug: plan.slug, title: plan.title }))} />
}
