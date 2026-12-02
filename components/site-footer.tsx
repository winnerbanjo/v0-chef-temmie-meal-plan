import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { InstagramIcon } from "@/components/site/instagram-icon"
import { Logo } from "@/components/site/logo"
import { BRAND } from "@/lib/brand"

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/plans", label: "Our Plans" },
  { href: "/about", label: "About the Chef" },
  { href: "/contact", label: "Contact" },
]

export type FooterPlan = { slug: string; title: string }

export function SiteFooter({ plans = [] }: { plans?: FooterPlan[] }) {
  return (
    <footer className="relative overflow-hidden bg-brand-navy text-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full border border-ochre/20 sm:h-[26rem] sm:w-[26rem]"
      />

      <div className="shell relative pt-16 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Logo tone="light" />
            <p className="mt-7 max-w-sm font-heading text-[1.6rem] leading-[1.22] text-ivory sm:text-[1.9rem]">
              {BRAND.statement}
            </p>
            <a
              href={BRAND.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 border-b border-ochre/50 pb-1 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-ochre transition-colors hover:border-ivory hover:text-ivory"
            >
              <InstagramIcon className="h-3.5 w-3.5" aria-hidden />
              Follow on Instagram
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              Explore
            </h2>
            <ul className="mt-5 space-y-3">
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              The collection
            </h2>
            <ul className="mt-5 space-y-3">
              {plans.map((plan) => (
                <li key={plan.slug}>
                  <Link
                    href={`/plans/${plan.slug}`}
                    className="text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {plan.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/plans"
                  className="text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                >
                  All plans
                </Link>
              </li>
              <li>
                <Link
                  href="/request"
                  className="text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                >
                  Request a plan
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ivory/50">
              Contact
            </h2>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="break-words text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                >
                  {BRAND.email}
                </a>
              </li>
              <li>
                <Link
                  href="/purchases"
                  className="text-[0.88rem] text-ivory/75 transition-colors hover:text-ivory"
                >
                  Open my plans
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div aria-hidden className="mt-14 overflow-hidden select-none">
          <p className="whitespace-nowrap font-heading text-[clamp(3.2rem,12.5vw,9rem)] leading-[0.82] text-ivory/[0.09]">
            Chef Temmie<span className="text-ochre/40">.</span>
          </p>
        </div>
      </div>

      <div className="relative mt-6 border-t border-ivory/15">
        <div className="shell flex flex-col gap-3 py-6 text-[0.6rem] uppercase tracking-[0.14em] text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Chef Temmie · All rights reserved</p>
          <p>Digital plans by {BRAND.creator}</p>
        </div>
      </div>
    </footer>
  )
}
