import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Mail } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { Breadcrumbs } from "@/components/site/breadcrumbs"
import { BrandMark } from "@/components/site/brand-mark"
import { InstagramIcon } from "@/components/site/instagram-icon"
import { getPlanCollection } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about a Chef Temmie plan, or need help opening one you already requested? Get in touch by email.",
}

const ROUTES = [
  {
    index: "01",
    title: "A question about a plan",
    body: "Not sure which plan fits your week, or what is inside one? Ask before you request.",
    action: { label: "hello@cheftemmie.com", href: "mailto:hello@cheftemmie.com?subject=Question%20about%20a%20plan" },
  },
  {
    index: "02",
    title: "Help with access",
    body: "Already requested a plan and cannot get into your library? Send the email you used.",
    action: { label: "hello@cheftemmie.com", href: "mailto:hello@cheftemmie.com?subject=Help%20with%20plan%20access" },
  },
  {
    index: "03",
    title: "Everything else",
    body: "Collaborations, press, or a note about the food. It all reaches the same inbox.",
    action: { label: "hello@cheftemmie.com", href: "mailto:hello@cheftemmie.com" },
  },
]

const SOCIAL = [
  { href: "https://www.instagram.com/cheftemmie/", label: "Instagram" },
]

export default async function ContactPage() {
  const { plans } = await getPlanCollection()

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="border-b border-line">
          <div className="shell pt-8 pb-14 lg:pt-10 lg:pb-20">
            <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Contact" }]} />

            <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className="eyebrow text-brand-blue">Contact</p>
                </div>
                <h1 className="mt-6 text-[clamp(2.8rem,6vw,4.7rem)] leading-[0.99]">
                  Say hello.
                </h1>
              </div>
              <div className="lg:col-span-4">
                <p className="lead max-w-sm">
                  One inbox, read by a real person. Whether it is a question before you request a plan
                  or help opening one, start here.
                </p>
              </div>
            </div>

            <div className="mt-12 border-t border-line pt-8">
              <a
                href="mailto:hello@cheftemmie.com"
                className="group inline-flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8"
              >
                <span className="flex h-12 w-12 items-center justify-center border border-line text-brand-navy transition-colors group-hover:border-brand-blue group-hover:text-brand-blue">
                  <Mail className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[0.6rem] uppercase tracking-[0.2em] text-muted-ink">
                    Email
                  </span>
                  <span className="mt-2 block font-heading text-[clamp(1.6rem,3.6vw,2.6rem)] leading-none text-brand-navy transition-colors group-hover:text-brand-blue">
                    hello@cheftemmie.com
                  </span>
                </span>
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="shell py-16 lg:py-24">
            <p className="eyebrow text-brand-blue">Where to start</p>
            <h2 className="mt-4 max-w-xl text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.03]">
              Pick the closest thing to your question.
            </h2>

            <div className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {ROUTES.map((route) => (
                <div key={route.index} className="border-t border-line pt-5">
                  <p className="index-mark">{route.index}</p>
                  <h3 className="mt-5 text-[1.35rem] leading-[1.15]">{route.title}</h3>
                  <p className="mt-3 text-[0.92rem] leading-[1.7] text-muted-ink">{route.body}</p>
                  <a
                    href={route.action.href}
                    className="mt-5 inline-block text-[0.72rem] uppercase tracking-[0.14em] text-brand-navy underline decoration-brand-navy/25 underline-offset-4 transition-colors hover:text-brand-blue"
                  >
                    {route.action.label}
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-16 grid gap-8 border-t border-line pt-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="eyebrow text-brand-blue">Elsewhere</p>
                <p className="mt-4 max-w-sm text-[0.94rem] leading-[1.7] text-muted-ink">
                  Chef Temmie cooks and shares the plans over on social. Follow along between emails.
                </p>
              </div>
              <ul className="flex flex-wrap items-start gap-x-10 gap-y-4 lg:col-span-6 lg:col-start-7">
                {SOCIAL.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      {social.label}
                      <InstagramIcon className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-mist">
          <div className="shell grid gap-6 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
            <div className="lg:col-span-7">
              <h2 className="text-[1.8rem] leading-[1.1] sm:text-[2.2rem]">
                Ready to request a plan instead?
              </h2>
              <p className="mt-3 text-[0.94rem] leading-[1.7] text-muted-ink">
                There is no checkout — just a short request form, then an email to verify it is you.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:col-start-9 lg:justify-end">
              <Link href="/request" className="btn btn-primary w-full sm:w-auto">
                Request a plan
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
