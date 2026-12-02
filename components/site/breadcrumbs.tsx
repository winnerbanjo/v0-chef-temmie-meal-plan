import Link from "next/link"

export type Crumb = { href?: string; label: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.62rem] uppercase tracking-[0.18em] text-muted-ink">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-3">
            {i > 0 ? (
              <span aria-hidden className="h-px w-4 bg-line" />
            ) : null}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-brand-blue">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-charcoal">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
