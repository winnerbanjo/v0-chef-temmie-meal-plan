import { Suspense } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { AssetFrame } from "@/components/site/asset-frame"
import { BrandMark } from "@/components/site/brand-mark"
import { MeetTheChef } from "@/components/site/meet-the-chef"
import { ProductPanel, ProductPanelSkeleton } from "@/components/site/product-panel"
import { SectionHeading } from "@/components/site/section-heading"
import { StarRating } from "@/components/star-rating"
import { getPlanCollection } from "@/lib/catalog"
import { BRAND_BENEFITS, RATING, REVIEWS } from "@/lib/brand"
import { getFeaturedVideos } from "@/lib/videos"

export const dynamic = "force-dynamic"

export default function HomePage() {
  const videos = getFeaturedVideos()

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line bg-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile opacity-50" />
          <div className="shell relative grid gap-12 pt-10 pb-14 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-20">
            <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-5">
              <div className="rise flex items-center gap-3">
                <BrandMark className="h-4 w-4" />
                <p className="eyebrow text-terracotta">Meal plans &amp; shopping guides</p>
              </div>

              <h1 className="rise rise-delay-1 mt-7 text-[clamp(2.85rem,6.4vw,5rem)] leading-[0.97]">
                Making everyday meals <span className="italic text-brand-blue">a little easier.</span>
              </h1>

              <p className="rise rise-delay-2 lead mt-7 max-w-[28rem]">
                Thoughtfully created meal plans and shopping guides to help you plan better, shop
                smarter and enjoy your food.
              </p>

              <div className="rise rise-delay-2 mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                <Link href="/plans" className="btn btn-primary w-full sm:w-auto">
                  Explore our plans
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 py-3 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-brand-navy"
                >
                  Meet Chef Temmie
                  <span className="h-px w-6 bg-brand-navy/40 transition-all duration-300 group-hover:w-9 group-hover:bg-brand-blue" />
                </Link>
              </div>

              <dl className="mt-12 grid max-w-md grid-cols-3 border-t border-brand-navy/15 pt-5">
                {[
                  { label: "Access", value: "Email-verified" },
                  { label: "Checkout", value: "None needed" },
                  { label: "Plans", value: "In one library" },
                ].map((item) => (
                  <div key={item.label} className="pr-4">
                    <dt className="text-[0.6rem] uppercase tracking-[0.18em] text-muted-ink">
                      {item.label}
                    </dt>
                    <dd className="mt-1.5 text-[0.9rem] text-charcoal">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-6 xl:col-span-7">
              <div className="relative mx-auto max-w-xl lg:ml-auto lg:mr-0">
                <div
                  aria-hidden
                  className="arch pointer-events-none absolute -inset-x-3 -top-3 bottom-8 border border-ochre/50"
                />
                <div className="arch relative overflow-hidden border border-brand-navy/15 bg-paper">
                  <AssetFrame
                    src="/chef-temmie.jpg"
                    alt="Portrait of Chef Temmie, the creator behind the meal plans and shopping guides"
                    label="Portrait"
                    placeholderTitle="Portrait of Chef Temmie to be supplied"
                    aspect="4 / 5"
                    priority
                    sizes="(max-width: 1024px) 100vw, 55vw"
                  />
                </div>

                <div className="relative -mt-10 ml-4 flex max-w-[17rem] items-center gap-3 border border-line bg-paper p-4 shadow-[0_10px_30px_rgba(18,61,112,0.08)] sm:ml-6">
                  <BrandMark className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-[0.58rem] uppercase tracking-[0.2em] text-muted-ink">
                      The chef
                    </p>
                    <p className="mt-1 text-[0.9rem] text-charcoal">Temitayo Oyebanjo</p>
                    <p className="text-[0.72rem] text-muted-ink">Creator &amp; home-cook coach</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Statement band */}
        <section className="relative overflow-hidden bg-brand-navy text-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-60" />
          <div className="shell relative grid gap-6 py-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-16">
            <p className="eyebrow text-ochre lg:col-span-3">The idea</p>
            <p className="font-heading text-[1.6rem] leading-[1.25] text-ivory sm:text-[2rem] lg:col-span-9 lg:text-[2.15rem]">
              Good food should not need a spreadsheet. Plan the week, shop once, and cook without
              thinking twice.
            </p>
          </div>
        </section>

        {/* Collection — rendered from the products table */}
        <section id="plans" className="border-b border-line">
          <div className="shell py-16 lg:py-24">
            <SectionHeading
              index="02"
              eyebrow="The collection"
              title="Plans for the week you actually have."
              description="Everything here is built for real kitchens and real budgets. Each plan is requested on its own, so you only take what you will use."
            />

            <Suspense fallback={<CollectionSkeleton />}>
              <Collection />
            </Suspense>
          </div>
        </section>

        <MeetTheChef videos={videos} />

        {/* Brand story */}
        <section className="border-b border-line">
          <div className="shell grid gap-12 py-16 lg:grid-cols-12 lg:gap-14 lg:py-24">
            <div className="lg:col-span-5">
              <div className="relative">
                <div aria-hidden className="absolute -left-3 -top-3 h-24 w-24 border-l border-t border-terracotta/50" />
                <div className="media border border-line">
                  <AssetFrame
                    src="/chef-temmie-kitchen.jpg"
                    alt="Chef Temmie at work in her kitchen"
                    label="In the kitchen"
                    placeholderTitle="Kitchen photograph to be supplied"
                    aspect="1 / 1"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.18em] text-muted-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-leaf" aria-hidden />
                Photographs from the Chef Temmie kitchen
              </p>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6 lg:col-start-7">
              <p className="eyebrow text-terracotta">04 — The chef</p>
              <h2 className="mt-5 text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.08]">
                Food, made with creativity, knowledge and a whole lot of heart.
              </h2>

              <div className="mt-6 space-y-4 text-[0.98rem] leading-[1.75] text-muted-ink">
                <p className="font-heading text-[1.25rem] leading-[1.5] text-brand-navy sm:text-[1.4rem]">
                  Chef Temmie is Temitayo Oyebanjo — a food creator, recipe developer and cooking
                  coach passionate about making food exciting, accessible and enjoyable.
                </p>
                <p>
                  Through her work, she brings together creativity, practical cooking and a deep
                  appreciation for food. From everyday home-cooked meals and Nigerian food inspiration
                  to creative recipes, food education and kitchen experiments, she makes cooking
                  something people can connect with, learn from and enjoy.
                </p>
                <p>
                  With a background in Microbiology and a genuine curiosity about food, she also
                  brings a thoughtful perspective to what happens beyond the plate, making food
                  science, safety and kitchen knowledge easier to understand and apply.
                </p>
                <p>
                  Beyond the kitchen, Chef Temmie shares glimpses of her lifestyle, personal
                  experiences, travels, family moments and the little things that make everyday life
                  interesting. Her content reflects a personality that goes beyond food, allowing her
                  audience to connect with the person behind the recipes.
                </p>
                <p>
                  Her approach is simple: good food doesn’t have to be complicated, cooking should
                  feel less intimidating, and there’s always room to be creative in the kitchen.
                </p>
                <p>
                  Whether she’s developing a new recipe, reinventing a familiar dish, sharing practical
                  kitchen knowledge, exploring new experiences or simply letting her audience into her
                  everyday life, Chef Temmie’s goal is to inspire people to live, eat and experience
                  life a little more joyfully.
                </p>
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                <BrandMark className="h-5 w-5" />
                <p className="font-heading text-[1.35rem] italic text-brand-navy">Temitayo</p>
                <span className="h-px flex-1 bg-line" aria-hidden />
                <Link href="/about" className="text-link">
                  Read her story
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="border-b border-line bg-ivory">
          <div className="shell py-16 lg:py-24">
            <SectionHeading
              index="05"
              eyebrow="Why it helps"
              title="Less friction between you and a good meal."
              description="The plans are not about doing more. They are about removing the small decisions that make cooking feel like effort."
            />

            <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {BRAND_BENEFITS.map((benefit) => (
                <div key={benefit.index} className="border-t border-brand-navy/15 pt-5">
                  <p className="index-mark">{benefit.index}</p>
                  <h3 className="mt-5 text-[1.35rem] leading-[1.15]">{benefit.title}</h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.7] text-muted-ink">{benefit.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="shell py-16 lg:py-24">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-terracotta">
                  <span className="mr-3 text-[0.6rem] tracking-[0.24em]">06</span>
                  From the students
                </p>
                <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.03]">
                  Loved by students.
                </h2>
              </div>
              <div className="flex items-center gap-3 sm:pb-2">
                <StarRating rating={RATING.score} />
                <span className="text-[0.8rem] text-muted-ink">
                  {RATING.score} / 5 · {RATING.count} reviews
                </span>
              </div>
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-0">
              {REVIEWS.map((review, i) => (
                <figure
                  key={review.name}
                  className={
                    "flex flex-col border-t border-brand-navy/15 pt-6 lg:px-8 lg:first:pl-0 lg:last:pr-0 " +
                    (i > 0 ? "lg:border-l lg:border-l-line" : "")
                  }
                >
                  <div className="flex items-center justify-between">
                    <StarRating rating={review.rating} />
                    <span className="font-heading text-[1.6rem] leading-none text-terracotta">
                      &ldquo;
                    </span>
                  </div>
                  <blockquote className="mt-5 flex-1 text-[1.02rem] leading-[1.7] text-charcoal">
                    {review.text}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted-ink">
                    <span className="h-px w-5 bg-terracotta/60" aria-hidden />
                    {review.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden bg-[#a9552f] text-ivory">
          <div aria-hidden className="pointer-events-none absolute inset-0 textile-dark opacity-50" />
          <div className="shell relative grid gap-10 py-16 lg:grid-cols-12 lg:items-end lg:gap-12 lg:py-24">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <BrandMark className="h-4 w-4 text-ochre" />
                <p className="eyebrow text-ivory/70">Start here</p>
              </div>
              <h2 className="mt-6 text-[clamp(2.3rem,5vw,3.9rem)] leading-[1.02] text-ivory">
                Start with the plan that fits your week.
              </h2>
              <p className="mt-5 max-w-lg text-[1.02rem] leading-[1.7] text-ivory/85">
                Request one plan, or come back for the other when you are ready. There is no cart,
                no checkout and no pressure.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4">
              <Link href="/plans" className="btn btn-light w-full">
                Explore the collection
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/request" className="btn btn-ghost-light w-full">
                Request a plan
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Suspense fallback={<SiteFooter />}>
        <FooterWithPlans />
      </Suspense>
    </div>
  )
}

async function Collection() {
  const { plans, status } = await getPlanCollection()

  if (status === "error") {
    return (
      <div className="mt-14 border border-line bg-ivory p-8 sm:p-12">
        <p className="index-mark">Paused</p>
        <h3 className="mt-5 max-w-lg text-[1.9rem] leading-[1.1] sm:text-[2.3rem]">
          We could not load the collection just now.
        </h3>
        <p className="mt-3 max-w-md text-[0.94rem] leading-[1.7] text-muted-ink">
          The collection is temporarily unavailable. Try again in a moment, or write to
          hello@cheftemmie.com and we will help.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary">
            Try again
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Contact
          </Link>
        </div>
      </div>
    )
  }

  if (status === "empty" || plans.length === 0) {
    return (
      <div className="mt-14 grid gap-0 border border-line bg-ivory lg:grid-cols-12">
        <div className="relative min-h-[260px] overflow-hidden border-b border-line lg:col-span-5 lg:border-b-0 lg:border-r">
          <div aria-hidden className="arch absolute -bottom-16 left-1/2 h-[320px] w-[240px] -translate-x-1/2 border border-ochre/50" />
          <div className="relative flex h-full flex-col justify-between p-7">
            <BrandMark className="h-6 w-6" />
            <p className="font-heading text-[2rem] leading-[1.05] text-brand-navy">
              The kitchen is
              <br />
              restocking.
            </p>
          </div>
        </div>
        <div className="p-7 sm:p-10 lg:col-span-7">
          <p className="index-mark">No plans published</p>
          <h3 className="mt-5 max-w-md text-[1.9rem] leading-[1.1] sm:text-[2.2rem]">
            New plans will appear here as soon as they are live.
          </h3>
          <p className="mt-3 max-w-md text-[0.94rem] leading-[1.7] text-muted-ink">
            The collection is published from the studio, so this page never shows anything that is
            not actually available. Check back shortly, or say hello and we will tell you when the
            next plan lands.
          </p>
          <div className="mt-7">
            <Link href="/contact" className="btn btn-outline">
              Say hello
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-2 lg:gap-12">
      {plans.map((plan, i) => (
        <ProductPanel
          key={plan.id}
          plan={plan}
          index={i}
          aspect={i % 2 === 0 ? "4 / 3" : "4 / 5"}
          priority={i === 0}
          className={i % 2 === 1 ? "lg:mt-20" : undefined}
        />
      ))}
    </div>
  )
}

function CollectionSkeleton() {
  return (
    <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-2 lg:gap-12" aria-hidden>
      <ProductPanelSkeleton />
      <ProductPanelSkeleton className="lg:mt-20" />
    </div>
  )
}

async function FooterWithPlans() {
  const { plans } = await getPlanCollection()
  return <SiteFooter plans={plans.map((plan) => ({ slug: plan.slug, title: plan.title }))} />
}
