import fs from "node:fs"
import path from "node:path"

/**
 * Curated editorial video collection for the "Meet the Chef" section.
 *
 * The developer supplies files in /public/videos and lists only the clips that
 * should be featured here. This manifest is editorial media only — it must
 * never carry product, pricing or plan data.
 *
 * Example entry:
 * {
 *   id: "weeknight-kitchen",
 *   title: "A weeknight in my kitchen",
 *   description: "One pot, a short ingredient list and dinner on the table.",
 *   src: "/videos/weeknight-kitchen.mp4",
 *   poster: "/videos/posters/weeknight-kitchen.jpg",
 *   duration: "0:38",
 *   shape: "portrait",
 * }
 *
 * Posters must be genuine frames from the clip or real brand photography.
 */
export type FeaturedVideo = {
  id: string
  title: string
  description: string
  /** Public URL of the video file in /public. */
  src: string
  /** Optional public URL of a real poster frame. */
  poster?: string
  /** Display duration, e.g. "0:38". */
  duration?: string
  /** Editorial proportion on desktop. */
  shape?: "portrait" | "landscape" | "square"
}

export const FEATURED_VIDEOS: FeaturedVideo[] = []

export type ResolvedVideo = FeaturedVideo & { posterSrc: string | null }

function publicAssetExists(publicPath: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", publicPath.replace(/^\//, "")))
  } catch {
    return false
  }
}

/** Only returns curated clips whose files are actually present. */
export function getFeaturedVideos(): ResolvedVideo[] {
  return FEATURED_VIDEOS.filter((video) => publicAssetExists(video.src)).map((video) => ({
    ...video,
    posterSrc: video.poster && publicAssetExists(video.poster) ? video.poster : null,
  }))
}
