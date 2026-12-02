import Link from "next/link"
import { cn } from "@/lib/utils"

export function Logo({
  className,
  tone = "navy",
}: {
  className?: string
  tone?: "navy" | "light"
}) {
  return (
    <Link
      href="/"
      aria-label="Chef Temmie — home"
      className={cn(
        "group inline-flex items-baseline gap-1.5 transition-opacity hover:opacity-80",
        className,
      )}
    >
      <span
        className={cn(
          "font-heading text-[1.4rem] leading-none tracking-[-0.02em] sm:text-[1.65rem]",
          tone === "light" ? "text-white" : "text-brand-navy",
        )}
      >
        Chef Temmie
      </span>
      <span
        aria-hidden
        className="mb-[4px] inline-block h-[5px] w-[5px] rounded-full bg-terracotta transition-transform duration-300 group-hover:scale-125"
      />
    </Link>
  )
}
