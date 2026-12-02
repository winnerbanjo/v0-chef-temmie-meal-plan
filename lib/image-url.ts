/**
 * Image URLs arrive from the database and occasionally from a CMS export.
 * Two formats that break a normal <img> are a Next.js optimizer URL from the
 * old site (`/_next/image?url=…`) and an HTML-escaped ampersand (`&amp;`).
 * Both are unwrapped here so the real CDN asset is used.
 */
export function normalizeImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null

  let value = raw.trim().replace(/&amp;/g, "&")
  if (!value) return null
  if (value.startsWith("//")) value = `https:${value}`

  try {
    const parsed = new URL(value, "http://local.invalid")
    if (parsed.pathname === "/_next/image") {
      const inner = parsed.searchParams.get("url")
      if (inner) {
        value =
          inner.startsWith("/") && !inner.startsWith("//") && /^https?:\/\//i.test(raw.trim())
            ? new URL(inner, parsed.origin).toString()
            : inner
      }
    }
  } catch {
    // A local public path is fine as-is.
  }

  return value
}
