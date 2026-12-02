import { ArrowUpRight } from "lucide-react"
import { AssetFrame } from "@/components/site/asset-frame"
import { InstagramIcon } from "@/components/site/instagram-icon"
import { VideoGallery } from "@/components/site/video-gallery"
import { BRAND } from "@/lib/brand"
import type { ResolvedVideo } from "@/lib/videos"

function PortraitCard() {
  return (
    <div className="arch overflow-hidden border border-brand-navy/15 bg-ivory">
      <AssetFrame
        src="/chef-temmie.jpg"
        alt="Portrait of Chef Temmie in her kitchen"
        label="Portrait"
        placeholderTitle="Portrait of Chef Temmie to be supplied"
        aspect="4 / 5"
        sizes="(max-width: 1024px) 100vw, 58vw"
      />
    </div>
  )
}

export function MeetTheChef({ videos }: { videos: ResolvedVideo[] }) {
  const hasVideos = videos.length > 0

  return (
    <section
      id="meet-the-chef"
      className="relative scroll-mt-24 overflow-hidden border-b border-line bg-ivory"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 textile opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-ochre/25 sm:h-96 sm:w-96"
      />

      <div className="shell relative py-16 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="eyebrow text-terracotta">03 — Meet the Chef</p>
            <h2 className="mt-5 text-[clamp(2.6rem,5.4vw,4.2rem)] leading-[0.99]">
              Meet the Chef.
            </h2>
            <p className="mt-4 max-w-md text-[1.05rem] leading-[1.6] text-brand-navy/80">
              The person, the passion and the kitchen behind the plans.
            </p>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-[0.92rem] leading-[1.7] text-muted-ink">
              Chef Temmie is Temitayo Oyebanjo — a home cook, cooking coach and the person behind
              every plan in the collection. This is where the kitchen is allowed to talk back.
            </p>

            <div className="mt-6 border-t border-brand-navy/15 pt-5">
              <p className="text-[1.02rem] text-brand-navy">More from my kitchen</p>
              <p className="mt-1.5 text-[0.84rem] leading-[1.6] text-muted-ink">
                Follow Chef Temmie on Instagram for more food, cooking and everyday kitchen moments.
              </p>
              <a
                href={BRAND.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 border-b border-brand-navy/25 pb-1 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-brand-navy transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <InstagramIcon className="h-3.5 w-3.5" aria-hidden />
                @cheftemmie
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 lg:mt-16">
          {hasVideos ? (
            <>
              <div className="lg:hidden">
                <PortraitCard />
                <p className="mt-4 text-[0.65rem] uppercase tracking-[0.16em] text-muted-ink">
                  Chef Temmie's kitchen films play on a larger screen · Or follow along on Instagram
                </p>
              </div>
              <div className="hidden lg:block">
                <VideoGallery videos={videos} />
              </div>
            </>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-7">
                <PortraitCard />
              </div>

              <div className="flex flex-col justify-between border border-brand-navy/15 bg-paper p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[0.58rem] uppercase tracking-[0.22em] text-terracotta">
                      Kitchen films
                    </p>
                    <span className="text-[0.58rem] uppercase tracking-[0.18em] text-muted-ink">
                      Coming soon
                    </span>
                  </div>

                  <h3 className="mt-8 max-w-xs text-[1.85rem] leading-[1.1]">
                    Cooking films from Temmie's kitchen will appear here.
                  </h3>
                  <p className="mt-4 max-w-sm text-[0.9rem] leading-[1.7] text-muted-ink">
                    Short clips of real cooking, real ingredients and the everyday kitchen moments
                    behind the plans. Until then, the kitchen is on Instagram.
                  </p>
                </div>

                <div className="mt-10 border-t border-line pt-5">
                  <a
                    href={BRAND.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-terracotta w-full"
                  >
                    <InstagramIcon className="h-4 w-4" aria-hidden />
                    Follow on Instagram
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                  <p className="mt-3 text-[0.7rem] leading-relaxed text-muted-ink">
                    Opens Instagram in a new tab.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
