"use client"

import { useEffect, useState } from "react"
import { ImageOff } from "lucide-react"
import { BrandMark } from "@/components/site/brand-mark"
import { cn } from "@/lib/utils"

/**
 * Remote plan artwork is served straight from its CDN. Next's optimizer is not
 * involved, so a CMS URL, a signed Firebase URL or a Supabase URL all work
 * without hostname configuration. A failed load stays on-brand and points at
 * the field to fix instead of showing a broken image.
 */
export function RemotePlanImage({
  src,
  alt,
  aspect = "4 / 3",
  priority = false,
  className,
}: {
  src: string
  alt: string
  aspect?: string
  priority?: boolean
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  return (
    <div
      className={cn("relative overflow-hidden bg-mist", className)}
      style={{ aspectRatio: aspect }}
    >
      {failed ? (
        <div className="absolute inset-0 flex flex-col justify-between border border-line p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[0.58rem] font-medium uppercase tracking-[0.24em] text-brand-blue">
              Chef Temmie
            </span>
            <span className="text-[0.58rem] font-medium uppercase tracking-[0.24em] text-muted-ink">
              Plan image
            </span>
          </div>

          <div className="flex flex-col items-start gap-3">
            <ImageOff className="h-5 w-5 text-brand-navy" aria-hidden />
            <p className="font-heading text-[1.45rem] leading-[1.05] text-brand-navy sm:text-[1.8rem]">
              This image could not load.
            </p>
          </div>

          <div className="border-t border-line pt-3">
            <p className="text-[0.65rem] leading-relaxed text-muted-ink">
              Check the image URL stored for this plan.
            </p>
            <p className="mt-1 truncate font-mono text-[0.6rem] text-charcoal" title={src}>
              {src}
            </p>
          </div>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  )
}
