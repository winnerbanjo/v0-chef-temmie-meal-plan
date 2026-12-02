"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Logo } from "@/components/site/logo"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/plans", label: "Our Plans" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
]

export function SiteNavbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="shell flex h-[74px] items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "relative py-2 text-[0.7rem] font-medium uppercase tracking-[0.18em] transition-colors",
                isActive(link.href)
                  ? "text-brand-blue"
                  : "text-charcoal hover:text-brand-blue",
              )}
            >
              {link.label}
              <span
                aria-hidden
                className={cn(
                  "absolute -bottom-0.5 left-0 h-[1.5px] bg-brand-blue transition-all duration-300",
                  isActive(link.href) ? "w-full" : "w-0",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            href="/purchases"
            className="hidden text-[0.7rem] font-medium uppercase tracking-[0.16em] text-muted-ink transition-colors hover:text-brand-navy sm:inline"
          >
            My plans
          </Link>
          <Link href="/plans" className="btn btn-navy hidden h-10 px-5 sm:inline-flex">
            Explore plans
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center border border-line text-brand-navy transition-colors hover:border-brand-navy lg:hidden"
          >
            <span className="relative block h-3 w-5" aria-hidden>
              <span
                className={cn(
                  "absolute left-0 top-0 h-[1.5px] w-full bg-current transition-transform duration-300",
                  open && "translate-y-[5.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-[5.5px] h-[1.5px] w-full bg-current transition-opacity duration-200",
                  open && "opacity-0",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-0 left-0 h-[1.5px] w-full bg-current transition-transform duration-300",
                  open && "-translate-y-[5.5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={cn(
          "overflow-hidden border-t border-line bg-paper transition-[max-height,opacity] duration-300 lg:hidden",
          open ? "max-h-[70vh] opacity-100" : "max-h-0 opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="shell flex flex-col py-4">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "flex items-center justify-between border-b border-line py-4 text-[0.78rem] font-medium uppercase tracking-[0.18em]",
                isActive(link.href) ? "text-brand-blue" : "text-charcoal",
              )}
            >
              {link.label}
              <span className="text-[0.6rem] tracking-[0.2em] text-muted-ink">
                {link.href === "/" ? "01" : link.href === "/plans" ? "02" : link.href === "/about" ? "03" : "04"}
              </span>
            </Link>
          ))}
          <Link
            href="/purchases"
            className="border-b border-line py-4 text-[0.78rem] font-medium uppercase tracking-[0.18em] text-charcoal"
          >
            My plans
          </Link>
          <Link href="/plans" className="btn btn-navy mt-5 w-full">
            Explore plans
          </Link>
        </nav>
      </div>
    </header>
  )
}
