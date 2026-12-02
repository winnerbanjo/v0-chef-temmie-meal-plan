import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { AssetFrame } from "@/components/site/asset-frame"
import { Breadcrumbs } from "@/components/site/breadcrumbs"
import { BrandMark } from "@/components/site/brand-mark"
import { getPlanCollection } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "About Chef Temmie",
  description:
    "Meet Temitayo Oyebanjo, the home cook and cooking coach behind every Chef Temmie plan.",
}

const PRINCIPLES = [
  {
    index: "01",
    title: "Keep it simple",
    body: "A plan is only useful if you can follow it on a Tuesday night. Everything is written to be cooked, not admired.",
  },
  {
    index: "02",
    title: "Respect the budget",
    body: "Student money is real money. The recipes are built around affordable ingredients and meals that stretch.",
  },
  {
    index: "03",
    title: "Make it repeatable",
    body: "The goal is a rhythm you can keep — a week you can plan, shop and cook again without starting over.",
  },
]

export default async function AboutPage() {
  const { plans } = await getPlanCollection()
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="border-b border-line">
          <div className="shell pt-8 pb-14 lg:pt-10 lg:pb-20">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "About" }]} />

            <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className="eyebrow text-brand-blue">The chef</p>
                </div>
                <h1 className="mt-6 text-[clamp(2.7rem,5.6vw,4.5rem)] leading-[0.99]">
                  The person behind{" "}
                  <span className="italic text-brand-blue">the plans.</span>
                </h1>
                <p className="lead mt-7 max-w-md">
                  Chef Temmie is Temitayo Oyebanjo — a home cook and cooking coach who makes everyday
                  food feel less complicated.
                </p>

                <dl className="mt-10 grid max-w-md grid-cols-2 gap-6 border-t border-line pt-5">
                  <div>
                    <dt className="text-[0.58rem] uppercase tracking-[0.18em] text-muted-ink">
                      Based in
                    </dt>
                    <dd className="mt-1.5 text-[0.92rem] text-charcoal">The kitchen, most days</dd>
                  </div>
                  <div>
                    <dt className="text-[0.58rem] uppercase tracking-[0.18em] text-muted-ink">
                      Works on
                    </dt>
                    <dd className="mt-1.5 text-[0.92rem] text-charcoal">Meal plans &amp; shopping guides</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6">
                <AssetFrame
                  src="/chef-temmie.jpg"
                  alt="Portrait of Chef Temmie (Temitayo Oyebanjo)"
                  label="Portrait"
                  placeholderTitle="Portrait of Chef Temmie to be supplied"
                  aspect="4 / 5"
                  priority
                  className="border border-line"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <p className="mt-4 text-[0.62rem] uppercase tracking-[0.18em] text-muted-ink">
                  Temitayo Oyebanjo · Creator &amp; home-cook coach
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-mist">
          <div className="shell grid gap-8 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="lg:col-span-3">
              <p className="eyebrow text-brand-blue">The story</p>
            </div>
            <div className="lg:col-span-7 lg:col-start-5">
              <p className="font-heading text-[1.55rem] leading-[1.35] text-brand-navy sm:text-[2rem]">
                &ldquo;Most people do not need another recipe. They need a week that makes sense.&rdquo;
              </p>
              <div className="mt-7 space-y-5 text-[1rem] leading-[1.8] text-muted-ink">
                <p>
                  Temmie started cooking the way most students do: a small kitchen, a tight budget and
                  a lot of evenings where the easiest option was to order in. The plans she writes now
                  come from that experience.
                </p>
                <p>
                  Her work is built around a simple belief — eating well at university should not
                  require a big budget, a lot of equipment or a spreadsheet. It should require a plan,
                  a shop and a little guidance in the kitchen.
                </p>
                <p>
                  That is what she offers: a plan for the cooking, and a plan for the shop that
                  makes it happen.
                </p>
              </div>
              <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                <BrandMark className="h-5 w-5" />
                <p className="font-heading text-[1.4rem] italic text-brand-navy">Temitayo</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="shell py-16 lg:py-24">
            <p className="eyebrow text-brand-blue">How she works</p>
            <h2 className="mt-4 max-w-2xl text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.03]">
              Three things every plan has to pass.
            </h2>

            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {PRINCIPLES.map((principle) => (
                <div key={principle.index} className="border-t border-line pt-5">
                  <p className="index-mark">{principle.index}</p>
                  <h3 className="mt-5 text-[1.4rem] leading-[1.15]">{principle.title}</h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.7] text-muted-ink">{principle.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-brand-navy">
          <div className="shell grid gap-8 py-14 lg:grid-cols-12 lg:items-end lg:py-20">
            <div className="lg:col-span-7">
              <p className="eyebrow text-white/55">The collection</p>
              <h2 className="mt-5 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] text-white">
                See what she has made for your week.
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:col-start-9 lg:justify-end">
              <Link href="/plans" className="btn btn-light w-full sm:w-auto">
                Explore the plans
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter plans={plans.map((plan) => ({ slug: plan.slug, title: plan.title }))} />
    </div>
  )
}
