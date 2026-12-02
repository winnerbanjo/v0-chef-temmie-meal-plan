import Image from "next/image"
import { AssetFrame } from "@/components/site/asset-frame"
import { cn } from "@/lib/utils"

export function PlanImage({
  imageUrl,
  alt,
  label,
  aspect = "4 / 3",
  priority = false,
  className,
  sizes = "(max-width: 1024px) 100vw, 50vw",
}: {
  imageUrl: string | null
  alt: string
  label: string
  aspect?: string
  priority?: boolean
  className?: string
  sizes?: string
}) {
  const isRemote = Boolean(imageUrl && /^https?:\/\//.test(imageUrl))

  if (isRemote && imageUrl) {
    return (
      <div
        className={cn("relative overflow-hidden bg-ivory", className)}
        style={{ aspectRatio: aspect }}
      >
        <Image
          src={imageUrl}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      </div>
    )
  }

  return (
    <AssetFrame
      src={imageUrl}
      alt={alt}
      label={label}
      placeholderTitle="Plan artwork to be supplied"
      aspect={aspect}
      priority={priority}
      className={className}
      sizes={sizes}
    />
  )
}
