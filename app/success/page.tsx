import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Mail } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { BrandMark } from "@/components/site/brand-mark"
import { accessLabel, getPlanBySlug } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Request received",
  robots: { index: false, follow: false },
}

const STEPS = [
  {
    index: "01",
    title: "Check your inbox",
    body: "We have emailed a confirmation of your request to the address you entered.",
  },
  {
    index: "02",
    title: "Verify it is you",
    body: "Open My plans, enter the same email and we will send a one-time code.",
  },
  {
    index: "03",
    title: "Open your library",
    body: "Once verified, your plan is there to view or download on any device.",
  },
]

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; plan?: string }>
}) {
  const { email, plan: planParam } = await searchParams
  const { plan, plans } = await getPlanBySlug(planParam ?? "")
  const planName = plan?.title ?? "your plan"
  const footerPlans = plans.map((item) => ({ slug: item.slug, title: item.title }))

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1 bg-ivory">
        <div className="shell py-14 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <BrandMark className="h-4 w-4" />
                <p className="eyebrow text-terracotta">Request received</p>
              </div>

              <h1 className="mt-6 text-[clamp(2.6rem,5.4vw,4.2rem)] leading-[0.99]">
                That is in.
                <br />
                <span className="italic text-brand-blue">Now check your inbox.</span>
              </h1>

              <p className="lead mt-6 max-w-lg">
                We have your request for {planName}. One more step — verifying your email — and it is
                yours.
              </p>

              <div className="mt-10 border-t border-brand-navy/15">
                {STEPS.map((step) => (
                  <div key={step.index} className="flex gap-5 border-b border-brand-navy/15 py-5 sm:gap-8">
                    <span className="index-mark mt-1 shrink-0">{step.index}</span>
                    <div>
                      <h2 className="text-[1.2rem] leading-[1.2]">{step.title}</h2>
                      <p className="mt-1.5 text-[0.9rem] leading-[1.65] text-muted-ink">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/purchases" className="btn btn-primary w-full sm:w-auto">
                  Open my plans
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/plans" className="btn btn-outline w-full sm:w-auto">
                  Back to the collection
                </Link>
              </div>

              <p className="mt-6 max-w-md text-[0.76rem] leading-relaxed text-muted-ink">
                Did not get the email? Check your spam folder, then use My plans to request a fresh
                access code.
              </p>
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <div className="border border-line bg-paper p-6 sm:p-8">
                <p className="text-[0.58rem] uppercase tracking-[0.22em] text-muted-ink">
                  Your request
                </p>
                <p className="mt-4 font-heading text-[1.75rem] leading-[1.05]">{planName}</p>
                {plan ? (
                  <p className="mt-3 text-[0.82rem] uppercase tracking-[0.14em] text-brand-blue">
                    {accessLabel(plan)}
                  </p>
                ) : null}

                {email ? (
                  <div className="mt-6 flex items-start gap-2.5 border-t border-line pt-5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-[0.58rem] uppercase tracking-[0.18em] text-muted-ink">
                        Sent to
                      </p>
                      <p className="mt-1 break-words text-[0.9rem] text-charcoal">{email}</p>
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-[0.78rem] leading-relaxed text-muted-ink">
                    Want another plan as well? Each one is requested separately and joins the same
                    library.
                  </p>
                  <Link href="/plans" className="mt-3 inline-block text-link">
                    See the collection
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter plans={footerPlans} />
    </div>
  )
}
