import fs from "node:fs"
import path from "node:path"
import Image from "next/image"
import { BrandMark } from "@/components/site/brand-mark"
import { cn } from "@/lib/utils"

type AssetFrameProps = {
  /** Public path of the brand asset, e.g. /chef-temmie.jpg */
  src?: string | null
  alt: string
  /** Short label shown across the top of the frame. */
  label: string
  /** Describes the asset the brand needs to supply. */
  placeholderTitle?: string
  aspect?: string
  priority?: boolean
  className?: string
  imageClassName?: string
  sizes?: string
}

function assetExists(src: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", src.replace(/^\//, "")))
  } catch {
    return false
  }
}

/**
 * The site never invents photography. If a real asset is missing, this frame
 * becomes a deliberate editorial placeholder naming the file the brand
 * should supply, rather than substituting a synthetic image.
 */
export function AssetFrame({
  src,
  alt,
  label,
  placeholderTitle = "Photograph to be supplied",
  aspect = "4 / 5",
  priority = false,
  className,
  imageClassName,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: AssetFrameProps) {
  const available = Boolean(src && assetExists(src))

  return (
    <div
      className={cn("relative overflow-hidden bg-mist", className)}
      style={{ aspectRatio: aspect }}
    >
      {available && src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between border border-line bg-mist p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[0.58rem] font-medium uppercase tracking-[0.24em] text-brand-blue">
              Chef Temmie
            </span>
            <span className="text-[0.58rem] font-medium uppercase tracking-[0.24em] text-muted-ink">
              {label}
            </span>
          </div>

          <div className="flex flex-col items-start gap-4">
            <BrandMark className="h-6 w-6" />
            <p className="font-heading text-[1.6rem] leading-[1.05] text-brand-navy sm:text-[2rem]">
              {placeholderTitle}
            </p>
          </div>

          <div className="border-t border-line pt-3">
            <p className="text-[0.65rem] leading-relaxed text-muted-ink">
              Drop the brand asset at{" "}
              <span className="font-mono text-[0.62rem] text-charcoal">{src ?? "/asset"}</span> and it
              appears here automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
