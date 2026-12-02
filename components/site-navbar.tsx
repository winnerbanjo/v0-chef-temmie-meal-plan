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

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="shell flex h-[68px] items-center justify-between gap-4 sm:h-[74px] sm:gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-9">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "relative inline-flex min-h-11 items-center whitespace-nowrap py-2 text-[0.7rem] font-medium uppercase tracking-[0.18em] transition-colors",
                isActive(link.href)
                  ? "text-brand-blue"
                  : "text-charcoal hover:text-brand-blue",
              )}
            >
              {link.label}
              <span
                aria-hidden
                className={cn(
                  "absolute bottom-1.5 left-0 h-[1.5px] bg-brand-blue transition-all duration-300",
                  isActive(link.href) ? "w-full" : "w-0",
                )}
              />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/purchases"
            className="hidden min-h-11 items-center whitespace-nowrap text-[0.7rem] font-medium uppercase tracking-[0.16em] text-muted-ink transition-colors hover:text-brand-navy sm:inline-flex"
          >
            My plans
          </Link>
          <Link href="/plans" className="btn btn-navy hidden min-h-11 whitespace-nowrap px-5 py-2.5 sm:inline-flex">
            Explore plans
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center border border-line text-brand-navy transition-colors hover:border-brand-navy lg:hidden"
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
        aria-hidden={!open}
        className={cn(
          "overflow-y-auto overscroll-contain border-t border-line bg-paper transition-[max-height,opacity,visibility] duration-300 lg:hidden",
          open
            ? "visible max-h-[calc(100dvh-68px)] opacity-100 sm:max-h-[calc(100dvh-74px)]"
            : "pointer-events-none invisible max-h-0 overflow-hidden border-t-0 opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="shell flex flex-col py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              tabIndex={open ? undefined : -1}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "flex min-h-12 items-center justify-between border-b border-line py-3.5 text-[0.78rem] font-medium uppercase tracking-[0.18em]",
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
            tabIndex={open ? undefined : -1}
            className="flex min-h-12 items-center border-b border-line py-3.5 text-[0.78rem] font-medium uppercase tracking-[0.18em] text-charcoal"
          >
            My plans
          </Link>
          <Link
            href="/plans"
            tabIndex={open ? undefined : -1}
            className="btn btn-navy mt-5 w-full"
          >
            Explore plans
          </Link>
        </nav>
      </div>
    </header>
  )
}
