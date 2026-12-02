import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { and, desc, eq } from "drizzle-orm"
import { ArrowRight, Download, ExternalLink, FileText } from "lucide-react"
import { SiteNavbar } from "@/components/site-navbar"
import { SiteFooter } from "@/components/site-footer"
import { BrandMark } from "@/components/site/brand-mark"
import { LogoutButton } from "@/components/logout-button"
import { db } from "@/lib/db"
import { purchases, products } from "@/lib/db/schema"
import { getAccessEmail } from "@/lib/session"
import { getPlanCollection } from "@/lib/catalog"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Your plans",
  robots: { index: false, follow: false },
}

export default async function MealPlanPage() {
  const email = await getAccessEmail()
  if (!email) redirect("/purchases")

  const { plans } = await getPlanCollection()
  const footerPlans = plans.map((plan) => ({ slug: plan.slug, title: plan.title }))

  const rows = await db
    .select({
      id: purchases.id,
      createdAt: purchases.createdAt,
      title: products.title,
      slug: products.slug,
      description: products.description,
      imageUrl: products.imageUrl,
      fileUrl: products.fileUrl,
    })
    .from(purchases)
    .leftJoin(products, eq(purchases.productId, products.id))
    .where(and(eq(purchases.email, email), eq(purchases.status, "completed")))
    .orderBy(desc(purchases.createdAt))

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteNavbar />

      <main className="flex-1">
        <section className="border-b border-line bg-mist">
          <div className="shell pt-8 pb-10 lg:pt-10 lg:pb-14">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <BrandMark className="h-4 w-4" />
                  <p className="eyebrow text-brand-blue">Your library</p>
                </div>
                <h1 className="mt-5 text-[clamp(2.4rem,5vw,3.8rem)] leading-[1]">
                  Your plans.
                </h1>
                <p className="mt-3 text-[0.88rem] text-muted-ink">
                  Signed in as <span className="text-charcoal">{email}</span>
                </p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </section>

        <section>
          <div className="shell py-10 lg:py-14">
            {rows.length === 0 ? (
              <div className="border border-line bg-paper p-8 sm:p-12">
                <p className="index-mark">No plans yet</p>
                <h2 className="mt-5 max-w-lg text-[1.9rem] leading-[1.1] sm:text-[2.4rem]">
                  This email is not linked to a plan.
                </h2>
                <p className="mt-3 max-w-md text-[0.94rem] leading-[1.7] text-muted-ink">
                  We could not find a completed request for {email}. Request a plan with this address,
                  or sign in with the email you used.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link href="/plans" className="btn btn-primary">
                    Explore the plans
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <Link href="/purchases" className="btn btn-outline">
                    Try another email
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-ink">
                      {rows.length === 1 ? "1 plan" : `${rows.length} plans`}
                    </p>
                    <h2 className="mt-2 text-[1.6rem] leading-[1.1]">Ready when you are.</h2>
                  </div>
                  <Link href="/plans" className="text-link">
                    Add another plan
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>

                <div>
                  {rows.map((row) => {
                    const index = String(rows.length - rows.indexOf(row)).padStart(2, "0")
                    const name = row.title ?? "Your plan"

                    return (
                      <article key={row.id} className="border-b border-line py-10 lg:py-14">
                        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                          <div className="lg:col-span-4">
                            <div className="relative aspect-[4/3] overflow-hidden border border-line bg-mist">
                              {row.imageUrl ? (
                                <Image
                                  src={row.imageUrl}
                                  alt={name}
                                  fill
                                  sizes="(max-width: 1024px) 100vw, 33vw"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full flex-col justify-between p-5">
                                  <BrandMark className="h-5 w-5" />
                                  <p className="text-[0.68rem] uppercase tracking-[0.18em] text-muted-ink">
                                    Plan artwork to be supplied
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col lg:col-span-7 lg:col-start-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <p className="index-mark">{index} — Digital plan</p>
                              <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted-ink">
                                Requested {row.createdAt?.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </p>
                            </div>

                            <h3 className="mt-4 text-[clamp(1.8rem,3.4vw,2.5rem)] leading-[1.05]">
                              {name}
                            </h3>

                            {row.description ? (
                              <p className="mt-3 max-w-lg text-[0.95rem] leading-[1.7] text-muted-ink">
                                {row.description}
                              </p>
                            ) : null}

                            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                              {row.fileUrl ? (
                                <>
                                  <a
                                    href={row.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    download
                                    className="btn btn-primary"
                                  >
                                    <Download className="h-4 w-4" aria-hidden />
                                    Download plan
                                  </a>
                                  <a
                                    href={row.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-outline"
                                  >
                                    <ExternalLink className="h-4 w-4" aria-hidden />
                                    View online
                                  </a>
                                </>
                              ) : (
                                <div className="flex items-start gap-3 border border-line bg-mist p-4">
                                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" aria-hidden />
                                  <div>
                                    <p className="text-[0.86rem] text-charcoal">
                                      Your file is being prepared.
                                    </p>
                                    <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-ink">
                                      Your access is confirmed. The downloadable file will appear
                                      here, and we will email you when it is ready.
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>

                            <p className="mt-6 border-t border-line pt-4 text-[0.68rem] uppercase tracking-[0.14em] text-muted-ink">
                              Access linked to {email}
                            </p>
                          </div>
                        </div>

                        {row.fileUrl ? (
                          <div className="mt-8 border border-line bg-mist">
                            <div className="flex items-center justify-between border-b border-line px-4 py-3">
                              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-charcoal">
                                Preview
                              </p>
                              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-muted-ink">
                                {name}
                              </p>
                            </div>
                            <iframe
                              src={row.fileUrl}
                              title={`${name} preview`}
                              className="h-[480px] w-full bg-paper"
                            />
                          </div>
                        ) : null}
                      </article>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <SiteFooter plans={footerPlans} />
    </div>
  )
}
