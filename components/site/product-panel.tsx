import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { PlanImage } from "@/components/site/plan-image"
import {
  accessLabel,
  isFestivePlan,
  planIndex,
  shortDescription,
  type Plan,
} from "@/lib/catalog"
import { cn } from "@/lib/utils"

export function ProductPanel({
  plan,
  index,
  aspect = "4 / 3",
  priority = false,
  className,
}: {
  plan: Plan
  index: number
  aspect?: string
  priority?: boolean
  className?: string
}) {
  const summary = shortDescription(plan.description)
  const festive = isFestivePlan(plan.slug)

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link
        href={`/plans/${plan.slug}`}
        aria-label={`Explore ${plan.title}`}
        className="media media-hover block border border-line"
      >
        <PlanImage
          imageUrl={plan.imageUrl}
          alt={plan.title}
          label="Plan artwork"
          aspect={aspect}
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </Link>

      <div className="flex items-center justify-between gap-4 border-b border-line py-4">
        <p className="index-mark">{planIndex(index)}</p>
        <p className="text-[0.62rem] uppercase tracking-[0.2em] text-muted-ink">
          {festive ? "Christmas edition" : "Digital plan"}
        </p>
      </div>

      <h3
        className={cn(
          "mt-5 text-[clamp(1.6rem,1.2rem+1.6vw,2.15rem)] leading-[1.08] sm:mt-6",
          festive && "title-festive",
        )}
      >
        <Link
          href={`/plans/${plan.slug}`}
          className={cn(
            "transition-colors",
            festive ? "hover:text-christmas-deep" : "hover:text-brand-blue",
          )}
        >
          {plan.title}
        </Link>
      </h3>

      {summary ? (
        <p className="mt-3 max-w-md text-[0.95rem] leading-[1.7] text-muted-ink sm:mt-4 sm:text-[0.98rem]">{summary}</p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 sm:mt-7">
        <Link href={`/plans/${plan.slug}`} className="text-link min-h-10">
          Explore the plan
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
        <span className="text-[0.66rem] uppercase tracking-[0.14em] text-muted-ink">
          {accessLabel(plan)}
        </span>
      </div>
    </article>
  )
}

export function ProductPanelSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col", className)} aria-hidden>
      <div className="aspect-[4/3] w-full border border-line bg-ivory" />
      <div className="flex items-center justify-between border-b border-line py-4">
        <span className="h-2 w-6 bg-line" />
        <span className="h-2 w-20 bg-line" />
      </div>
      <span className="mt-6 h-7 w-3/4 bg-ivory" />
      <span className="mt-4 h-3 w-full bg-ivory" />
      <span className="mt-2 h-3 w-5/6 bg-ivory" />
      <div className="mt-7 flex items-center justify-between border-t border-line pt-5">
        <span className="h-3 w-28 bg-ivory" />
        <span className="h-3 w-24 bg-ivory" />
      </div>
    </div>
  )
}
