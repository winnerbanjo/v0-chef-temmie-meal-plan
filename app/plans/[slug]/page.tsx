import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, ExternalLink } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { Breadcrumbs } from "@/components/site/breadcrumbs"
import { BrandMark } from "@/components/site/brand-mark"
import { FaqList } from "@/components/site/faq-list"
import { PlanImage } from "@/components/site/plan-image"
import { SectionHeading } from "@/components/site/section-heading"
import {
  accessLabel,
  descriptionParagraphs,
  getPlanBySlug,
  isFestivePlan,
  planIndex,
  shortDescription,
} from "@/lib/catalog"
import { REQUEST_STEPS, SHARED_FAQS } from "@/lib/brand"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const { plan } = await getPlanBySlug(slug)

  if (!plan) return { title: "Plan not found" }

  return {
    title: plan.title,
    description: shortDescription(plan.description, 160) || undefined,
  }
}

const RECEIVE = [
  { label: "Format", value: "Digital plan" },
  { label: "Access", value: "Linked to your email" },
  { label: "Delivery", value: "Your plan library" },
]

export default async function PlanPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { plan, plans, status } = await getPlanBySlug(slug)

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <SiteNavbar />
        <main className="flex flex-1 items-center bg-ivory">
          <div className="shell py-20">
            <p className="index-mark">Temporarily unavailable</p>
            <h1 className="mt-5 max-w-xl text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02]">
              This plan could not be loaded.
            </h1>
            <p className="mt-4 max-w-md text-[0.95rem] leading-[1.7] text-muted-ink">
              The collection is published from the studio, and we cannot reach it right now. Try
              again, or browse everything that is currently available.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/plans" className="btn btn-primary">
                View the collection
              </Link>
              <Link href="/contact" className="btn btn-outline">
                Contact
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  if (!plan) notFound()

  const paragraphs = descriptionParagraphs(plan.description)
  const index = plans.findIndex((item) => item.id === plan.id)
  const others = plans.filter((item) => item.id !== plan.id)
  const footerPlans = plans.map((item) => ({ slug: item.slug, title: item.title }))
  const festive = isFestivePlan(plan.slug)

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-line bg-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile opacity-40" />
          <div className="shell relative pt-8 pb-14 lg:pt-10 lg:pb-20">
            <Breadcrumbs
              items={[
                { href: "/", label: "Home" },
                { href: "/plans", label: "Our Plans" },
                { label: plan.title },
              ]}
            />

            <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className={`eyebrow ${festive ? "text-christmas" : "text-terracotta"}`}>
                    {planIndex(Math.max(index, 0))} — {festive ? "Christmas edition" : "Digital plan"}
                  </p>
                </div>

                <h1
                  className={`mt-6 text-[clamp(2.5rem,5.2vw,4.2rem)] leading-[1]${festive ? " title-festive" : ""}`}
                >
                  {plan.title}
                </h1>

                {festive ? (
                  <span aria-hidden className="festive-rule mt-6 block h-[3px] w-28" />
                ) : null}

                {shortDescription(plan.description) ? (
                  <p className="lead mt-6 max-w-lg">{shortDescription(plan.description)}</p>
                ) : null}

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                  <Link
                    href={`/request?plan=${encodeURIComponent(plan.slug)}`}
                    className="btn btn-primary w-full sm:w-auto"
                  >
                    Request this plan
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <Link href="#about" className="btn btn-outline w-full sm:w-auto">
                    About this plan
                  </Link>
                </div>

                <p className="mt-5 text-[0.68rem] uppercase tracking-[0.16em] text-muted-ink">
                  {accessLabel(plan)}
                </p>

                <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-brand-navy/15 pt-5">
                  {RECEIVE.map((detail) => (
                    <div key={detail.label}>
                      <dt className="text-[0.58rem] uppercase tracking-[0.18em] text-muted-ink">
                        {detail.label}
                      </dt>
                      <dd className="mt-1.5 text-[0.82rem] leading-snug text-charcoal">
                        {detail.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6">
                <div className="relative">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -inset-x-2 -top-2 bottom-6 border border-ochre/40"
                  />
                  <div className="relative overflow-hidden border border-brand-navy/15">
                    <PlanImage
                      imageUrl={plan.imageUrl}
                      alt={plan.title}
                      label="Plan artwork"
                      aspect="4 / 5"
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                </div>
                <div className="mt-4 flex items-start justify-between gap-6">
                  <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-ink">
                    Chef Temmie · {plan.title}
                  </p>
                  <p
                    className={`text-[0.62rem] uppercase tracking-[0.18em] ${festive ? "text-christmas" : "text-terracotta"}`}
                  >
                    {festive ? "Christmas edition" : "Studio edition"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 border-b border-line">
          <div className="shell grid gap-8 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
            <div className="lg:col-span-3">
              <p className="eyebrow text-terracotta">About this plan</p>
            </div>
            <div className="lg:col-span-8 lg:col-start-5">
              {paragraphs.length > 0 ? (
                <div className="space-y-5">
                  {paragraphs.map((paragraph, i) => (
                    <p
                      key={i}
                      className={
                        i === 0
                          ? "font-heading text-[1.5rem] leading-[1.35] text-brand-navy sm:text-[1.95rem]"
                          : "max-w-2xl text-[0.98rem] leading-[1.75] text-muted-ink"
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="max-w-xl text-[1rem] leading-[1.7] text-muted-ink">
                  This plan is published without a written description. Request it below and we will
                  send the details by email.
                </p>
              )}
            </div>
          </div>
        </section>

        {plan.fileUrl ? (
          <section className="border-b border-line bg-ivory">
            <div className="shell py-14 lg:py-20">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow text-terracotta">Inside the plan</p>
                  <h2 className="mt-4 max-w-xl text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.04]">
                    The real file, before you request it.
                  </h2>
                </div>
                <a
                  href={plan.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  Open in a new tab
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>

              <div className="mt-8 border border-line bg-paper">
                <iframe
                  src={plan.fileUrl}
                  title={`${plan.title} preview`}
                  className="h-[520px] w-full"
                />
              </div>
            </div>
          </section>
        ) : null}

        <section className="relative overflow-hidden border-b border-line bg-brand-navy">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-50" />
          <div className="shell relative py-16 lg:py-24">
            <p className="eyebrow text-ochre">How it works</p>
            <h2 className="mt-4 max-w-xl text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.03] text-ivory">
              Three steps, then you are cooking.
            </h2>

            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {REQUEST_STEPS.map((step, i) => (
                <div key={step.title} className="border-t border-ivory/20 pt-6">
                  <p className="font-heading text-[2.4rem] leading-none text-ivory/35">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-5 text-[1.45rem] leading-[1.15] text-ivory">{step.title}</h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.7] text-ivory/70">{step.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-12 border-t border-ivory/20 pt-6 text-[0.66rem] uppercase tracking-[0.16em] text-ivory/55">
              Each plan is requested separately · Everything you own lives in one library
            </p>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="shell grid gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
            <div className="lg:col-span-4">
              <p className="eyebrow text-terracotta">Questions</p>
              <h2 className="mt-5 max-w-xs text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.06]">
                Good to know before you request.
              </h2>
              <p className="mt-5 max-w-xs text-[0.92rem] leading-[1.7] text-muted-ink">
                Still unsure? Write to{" "}
                <a
                  href="mailto:hello@cheftemmie.com"
                  className="text-brand-navy underline underline-offset-4"
                >
                  hello@cheftemmie.com
                </a>
                .
              </p>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <FaqList items={SHARED_FAQS} idPrefix={plan.slug} />
            </div>
          </div>
        </section>

        {others.length > 0 ? (
          <section className="border-b border-line bg-ivory">
            <div className="shell py-14 lg:py-20">
              <SectionHeading
                eyebrow="Also in the collection"
                title="There may be more than one piece to this."
                description="Every plan is published separately, so the collection grows without changing this page."
              />

              <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((other, i) => (
                  <Link
                    key={other.id}
                    href={`/plans/${other.slug}`}
                    className="group border border-line bg-paper transition-colors hover:border-brand-navy/40"
                  >
                    <PlanImage
                      imageUrl={other.imageUrl}
                      alt={other.title}
                      label="Plan artwork"
                      aspect="16 / 10"
                      sizes="(max-width: 1024px) 100vw, 30vw"
                    />
                    <div className="p-5">
                      <p className="index-mark">{planIndex(i)}</p>
                      <h3 className="mt-3 text-[1.35rem] leading-[1.12]">{other.title}</h3>
                      <p className="mt-2 line-clamp-2 text-[0.86rem] leading-[1.6] text-muted-ink">
                        {shortDescription(other.description, 110)}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-brand-navy">
                        View plan
                        <ArrowRight className="h-3 w-3" aria-hidden />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="relative overflow-hidden bg-[#a9552f]">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-50" />
          <div className="shell relative grid gap-8 py-14 lg:grid-cols-12 lg:items-end lg:py-20">
            <div className="lg:col-span-7">
              <p className="eyebrow text-ivory/70">{accessLabel(plan)}</p>
              <h2 className="mt-5 text-[clamp(2.1rem,4.4vw,3.3rem)] leading-[1.02] text-ivory">
                Ready to make the week easier?
              </h2>
              <p className="mt-4 max-w-lg text-[1rem] leading-[1.7] text-ivory/85">
                Request {plan.title} and we will email you the next step. There is no checkout on
                this site.
              </p>
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <Link
                href={`/request?plan=${encodeURIComponent(plan.slug)}`}
                className="btn btn-light w-full"
              >
                Request this plan
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter plans={footerPlans} />
    </div>
  )
}
