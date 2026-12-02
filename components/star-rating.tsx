import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export function StarRating({
  rating,
  className,
  size = 13,
}: {
  rating: number
  className?: string
  size?: number
}) {
  return (
    <div className={cn("flex items-center gap-1", className)} aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i + 1 <= Math.round(rating)
        return (
          <Star
            key={i}
            strokeWidth={1.25}
            style={{ width: size, height: size }}
            className={filled ? "fill-brand-navy text-brand-navy" : "fill-line text-line"}
          />
        )
      })}
    </div>
  )
}
