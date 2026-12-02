"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Play } from "lucide-react"
import type { ResolvedVideo } from "@/lib/videos"
import { cn } from "@/lib/utils"

export function VideoGallery({ videos }: { videos: ResolvedVideo[] }) {
  const [isDesktop, setIsDesktop] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")

    function update(event: MediaQueryListEvent | MediaQueryList) {
      setIsDesktop(event.matches)
      // Leaving desktop unmounts any video that was playing.
      if (!event.matches) setActiveId(null)
    }

    update(query)
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  // No video element is mounted below the desktop breakpoint, so mobile never
  // requests the large files.
  if (!isDesktop) return null

  const [feature, ...rest] = videos
  const single = videos.length === 1

  return (
    <div className={cn("flex flex-col gap-8", !single && "lg:flex-row lg:gap-8")}>
      <div className={cn(single ? "w-full" : "lg:w-[58%]")}>
        <VideoFigure
          video={feature}
          index={0}
          active={activeId === feature.id}
          onPlay={() => setActiveId(feature.id)}
          aspect={single ? "aspect-[16/9]" : "aspect-[4/5]"}
        />
      </div>

      {rest.length > 0 ? (
        <div className="flex flex-col gap-8 lg:w-[42%]">
          {rest.map((video, i) => (
            <VideoFigure
              key={video.id}
              video={video}
              index={i + 1}
              active={activeId === video.id}
              onPlay={() => setActiveId(video.id)}
              aspect={video.shape === "portrait" ? "aspect-[4/5]" : "aspect-[16/10]"}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function VideoFigure({
  video,
  index,
  active,
  onPlay,
  aspect,
}: {
  video: ResolvedVideo
  index: number
  active: boolean
  onPlay: () => void
  aspect: string
}) {
  return (
    <figure>
      <div className={cn("relative overflow-hidden border border-brand-navy/20 bg-brand-navy", aspect)}>
        {active ? (
          <video
            src={video.src}
            poster={video.posterSrc ?? undefined}
            controls
            autoPlay
            playsInline
            preload="none"
            className="h-full w-full object-cover"
          >
            Your browser does not support this video.
          </video>
        ) : (
          <>
            {video.posterSrc ? (
              <Image
                src={video.posterSrc}
                alt=""
                fill
                sizes="(max-width: 1280px) 60vw, 760px"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 textile-dark bg-brand-navy">
                <span className="absolute inset-0 flex items-end p-6 font-heading text-[4rem] leading-none text-ivory/20">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            )}

            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-brand-navy/55 via-brand-navy/5 to-transparent"
            />

            <button
              type="button"
              onClick={onPlay}
              className="group absolute inset-0 flex items-center justify-center focus-visible:outline-offset-[-4px]"
              aria-label={`Play ${video.title}`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/70 bg-brand-navy/25 text-ivory backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:bg-ivory group-hover:text-brand-navy sm:h-20 sm:w-20">
                <Play className="ml-1 h-5 w-5 fill-current" aria-hidden />
              </span>
            </button>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
              <p className="text-[0.58rem] uppercase tracking-[0.2em] text-ivory/80">
                Film {String(index + 1).padStart(2, "0")}
              </p>
              {video.duration ? (
                <p className="text-[0.58rem] uppercase tracking-[0.16em] text-ivory/80">
                  {video.duration}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>

      <figcaption className="border-b border-line py-4">
        <h3 className="text-[1.35rem] leading-[1.15] text-brand-navy">{video.title}</h3>
        <p className="mt-2 max-w-md text-[0.88rem] leading-[1.65] text-muted-ink">
          {video.description}
        </p>
      </figcaption>
    </figure>
  )
}
