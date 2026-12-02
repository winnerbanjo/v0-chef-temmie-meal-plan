import { AssetFrame } from "@/components/site/asset-frame"
import { RemotePlanImage } from "@/components/site/remote-plan-image"
import { normalizeImageUrl } from "@/lib/image-url"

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
  const resolved = normalizeImageUrl(imageUrl)
  const isRemote = Boolean(resolved && /^https?:\/\//i.test(resolved))

  if (isRemote && resolved) {
    return (
      <RemotePlanImage
        src={resolved}
        alt={alt}
        aspect={aspect}
        priority={priority}
        className={className}
      />
    )
  }

  return (
    <AssetFrame
      src={resolved}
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
