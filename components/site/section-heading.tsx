import { cn } from "@/lib/utils"

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  className,
  tone = "dark",
}: {
  index?: string
  eyebrow: string
  title: string
  description?: string
  className?: string
  tone?: "dark" | "light"
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16",
        className,
      )}
    >
      <div>
        <p
          className={cn(
            "eyebrow",
            tone === "light" ? "text-white/60" : "text-brand-blue",
          )}
        >
          {index ? <span className="mr-3 text-[0.6rem] tracking-[0.24em]">{index}</span> : null}
          {eyebrow}
        </p>
        <h2
          className={cn(
            "mt-4 max-w-2xl text-[clamp(1.75rem,1.2rem+3vw,3.35rem)] leading-[1.05]",
            tone === "light" && "text-white",
          )}
        >
          {title}
        </h2>
      </div>
      {description ? (
        <p
          className={cn(
            "max-w-sm text-[0.95rem] leading-[1.7] lg:pb-2",
            tone === "light" ? "text-white/70" : "text-muted-ink",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
