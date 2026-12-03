"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import useSWR, { mutate } from "swr"
import { ExternalLink, Loader2, Plus, Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type AdminPlan = {
  id: number
  title: string
  slug: string
  description: string | null
  price: number
  currency: string
  imageUrl: string | null
  fileUrl: string | null
  isActive: boolean
  welcomeEmailEnabled: boolean
  createdAt: string | null
  updatedAt: string | null
}

type PlansResponse = {
  products: AdminPlan[]
}

type PlanForm = {
  title: string
  slug: string
  description: string
  price: string
  currency: string
  imageUrl: string
  fileUrl: string
  isActive: boolean
}

const EMPTY_FORM: PlanForm = {
  title: "",
  slug: "",
  description: "",
  price: "0",
  currency: "USD",
  imageUrl: "",
  fileUrl: "",
  isActive: true,
}

// Stable empty list: a fresh [] on every render would re-run the form-sync
// effect each time and wipe whatever the admin is typing.
const EMPTY_PRODUCTS: AdminPlan[] = []

const CURRENCIES = ["USD", "NGN", "GBP", "EUR"]

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function toForm(plan: AdminPlan): PlanForm {
  return {
    title: plan.title,
    slug: plan.slug,
    description: plan.description ?? "",
    price: String(plan.price / 100),
    currency: plan.currency,
    imageUrl: plan.imageUrl ?? "",
    fileUrl: plan.fileUrl ?? "",
    isActive: plan.isActive,
  }
}

function PanelHeading({
  title,
  description,
  meta,
}: {
  title: string
  description: string
  meta?: string
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-5 sm:px-5">
      <div>
        <h3 className="text-[1.35rem] leading-[1.1]">{title}</h3>
        <p className="mt-1 text-[0.82rem] text-muted-ink">{description}</p>
      </div>
      {meta ? (
        <p className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">{meta}</p>
      ) : null}
    </div>
  )
}

export function AdminPlans() {
  const { data, error, isLoading } = useSWR<PlansResponse>("/api/admin/plans", fetcher)
  const products = data?.products ?? EMPTY_PRODUCTS

  const [selectedId, setSelectedId] = useState<number | "new" | null>(null)
  const [form, setForm] = useState<PlanForm>(EMPTY_FORM)
  const [slugTouched, setSlugTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const selected = selectedId === "new" ? null : products.find((p) => p.id === selectedId) ?? null

  useEffect(() => {
    if (selectedId !== null || isLoading) return
    setSelectedId(products[0]?.id ?? "new")
  }, [selectedId, products, isLoading])

  // Tracks the server version already loaded into the form, so a background
  // revalidation cannot reset the fields while the admin is typing.
  const syncedPlan = useRef<string | null>(null)

  useEffect(() => {
    if (selectedId === null) return

    if (selectedId === "new") {
      if (syncedPlan.current === "new") return
      syncedPlan.current = "new"
      setForm(EMPTY_FORM)
      setSlugTouched(false)
      setImageFailed(false)
      return
    }

    const plan = data?.products?.find((p) => p.id === selectedId)
    if (!plan) return

    const version = `${plan.id}:${plan.updatedAt ?? ""}`
    if (syncedPlan.current === version) return
    syncedPlan.current = version
    setForm(toForm(plan))
    setSlugTouched(true)
    setImageFailed(false)
  }, [selectedId, data])

  function startNew() {
    setSelectedId("new")
    setForm(EMPTY_FORM)
    setSlugTouched(false)
    setImageFailed(false)
  }

  function update<K extends keyof PlanForm>(key: K, value: PlanForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function changeTitle(value: string) {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
    }))
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (saving) return

    if (form.title.trim().length < 2) {
      toast.error("Add a plan name.")
      return
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      toast.error("Use a lowercase slug with letters, numbers and hyphens.")
      return
    }

    const price = Number(form.price)
    if (!Number.isFinite(price) || price < 0) {
      toast.error("Enter a valid price, or 0 for a free plan.")
      return
    }

    setSaving(true)
    try {
      const isNew = selectedId === "new"
      const res = await fetch("/api/admin/plans", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isNew ? {} : { id: selectedId }),
          title: form.title.trim(),
          slug: form.slug.trim(),
          description: form.description,
          price: Math.round(price * 100),
          currency: form.currency,
          imageUrl: form.imageUrl.trim(),
          fileUrl: form.fileUrl.trim(),
          isActive: form.isActive,
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error ?? "Could not save this plan.")
        return
      }

      toast.success(isNew ? "Plan created." : "Plan saved.")
      await mutate("/api/admin/plans")
      await mutate("/api/admin/welcome-emails")
      if (result.product?.id) setSelectedId(result.product.id)
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-6 grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
      <div className="h-fit border border-line bg-paper">
        <PanelHeading
          title="Plans"
          description="The catalogue behind the storefront."
          meta={`${products.length} total`}
        />

        <button
          type="button"
          onClick={startNew}
          className="flex w-full items-center gap-2 border-b border-line px-4 py-3 text-left text-[0.72rem] font-medium uppercase tracking-[0.14em] text-brand-navy transition-colors hover:bg-brand-blue-soft"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Add a plan
        </button>

        <div className="divide-y divide-line">
          {error ? (
            <div className="px-4 py-10 text-center text-[0.82rem] leading-relaxed text-muted-ink">
              Could not load plans. Check that the database is reachable, then reload this page.
            </div>
          ) : isLoading ? (
            <div className="py-14 text-center">
              <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-navy" />
            </div>
          ) : products.length ? (
            products.map((plan) => {
              const active = plan.id === selectedId
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedId(plan.id)}
                  aria-pressed={active}
                  className={cn(
                    "w-full border-l-2 px-4 py-4 text-left transition-colors",
                    active
                      ? "border-brand-blue bg-brand-blue-soft"
                      : "border-transparent hover:bg-mist",
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-[0.85rem] font-medium leading-snug text-charcoal">
                      {plan.title}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 inline-flex shrink-0 items-center gap-1.5 border px-1.5 py-0.5 text-[0.54rem] uppercase tracking-[0.12em]",
                        plan.isActive
                          ? "border-brand-navy/20 bg-paper text-brand-navy"
                          : "border-line bg-paper text-muted-ink",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "h-1 w-1 rounded-full",
                          plan.isActive ? "bg-brand-navy" : "bg-muted-ink/50",
                        )}
                      />
                      {plan.isActive ? "Live" : "Hidden"}
                    </span>
                  </span>
                  <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.12em] text-muted-ink">
                    {plan.slug}
                    {plan.welcomeEmailEnabled ? " · welcome email on" : ""}
                  </span>
                </button>
              )
            })
          ) : (
            <div className="px-4 py-10 text-center text-[0.82rem] leading-relaxed text-muted-ink">
              No plans yet. Add the first one to publish it on the site and connect a welcome
              email.
            </div>
          )}
        </div>
      </div>

      <form onSubmit={save} className="min-w-0 border border-line bg-paper">
        <PanelHeading
          title={selectedId === "new" ? "New plan" : selected?.title ?? "Plan"}
          description={
            selectedId === "new"
              ? "Name it, describe it, and point it at its image and file."
              : "Edit the catalogue entry. Changes appear on the website immediately."
          }
          meta={form.isActive ? "Live" : "Hidden"}
        />

        <div className="space-y-6 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="plan-title">Plan name</Label>
              <Input
                id="plan-title"
                value={form.title}
                onChange={(e) => changeTitle(e.target.value)}
                placeholder="Chef Temmie’s Christmas Cooking Shopping Guide"
                maxLength={160}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="plan-slug">Slug</Label>
              <Input
                id="plan-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  update("slug", slugify(e.target.value))
                }}
                placeholder="christmas-cooking-shopping-guide"
                maxLength={160}
                spellCheck={false}
              />
              <p className="text-[0.7rem] leading-relaxed text-muted-ink">
                Public URL: <span className="font-mono">/plans/{form.slug || "your-slug"}</span>.
                Changing this on a live plan changes its link.
              </p>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="plan-description">Description</Label>
              <Textarea
                id="plan-description"
                rows={7}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="What the plan includes, who it is for, and what they will be able to cook."
                maxLength={20_000}
              />
              <p className="text-[0.7rem] leading-relaxed text-muted-ink">
                Blank lines create separate paragraphs on the plan page.
              </p>
            </div>
          </div>

          <div className="border-t border-line pt-6">
            <p className="text-[0.58rem] uppercase tracking-[0.18em] text-brand-blue">
              Access and assets
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
              <div className="space-y-2">
                <Label htmlFor="plan-price">Price</Label>
                <Input
                  id="plan-price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={form.price}
                  onChange={(e) => update("price", e.target.value)}
                />
                <p className="text-[0.7rem] text-muted-ink">Set 0 for a free plan.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="plan-currency">Currency</Label>
                <select
                  id="plan-currency"
                  value={form.currency}
                  onChange={(e) => update("currency", e.target.value)}
                  className="h-9 w-full border border-line bg-paper px-3 text-[0.82rem] text-charcoal outline-none focus-visible:border-brand-blue"
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Label htmlFor="plan-image">Image URL</Label>
              <Input
                id="plan-image"
                value={form.imageUrl}
                onChange={(e) => {
                  setImageFailed(false)
                  update("imageUrl", e.target.value)
                }}
                placeholder="https://res.cloudinary.com/.../guide-cover.jpg or /meal-plan-cover.png"
                spellCheck={false}
              />
              <p className="text-[0.7rem] leading-relaxed text-muted-ink">
                A direct image URL, or a file in <span className="font-mono">/public</span>.
              </p>
            </div>

            {form.imageUrl ? (
              <div className="mt-3 aspect-[4/3] w-full max-w-xs overflow-hidden border border-line bg-mist">
                {imageFailed ? (
                  <div className="flex h-full items-center justify-center px-4 text-center text-[0.72rem] text-muted-ink">
                    Image preview could not load. Check the URL.
                  </div>
                ) : (
                  // Admin-only preview; remote URLs are loaded directly.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={() => setImageFailed(true)}
                  />
                )}
              </div>
            ) : null}

            <div className="mt-5 space-y-2">
              <Label htmlFor="plan-file">Plan file URL</Label>
              <Input
                id="plan-file"
                value={form.fileUrl}
                onChange={(e) => update("fileUrl", e.target.value)}
                placeholder="https://res.cloudinary.com/.../christmas-guide.pdf"
                spellCheck={false}
              />
              <p className="text-[0.7rem] leading-relaxed text-muted-ink">
                The downloadable PDF or file customers receive after verifying their email.
              </p>
              {form.fileUrl ? (
                <a
                  href={form.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[0.72rem] text-brand-blue underline underline-offset-2"
                >
                  Open file
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-3 border border-line bg-mist p-3.5">
            <Checkbox
              checked={form.isActive}
              onCheckedChange={(value) => update("isActive", Boolean(value))}
              className="mt-0.5"
            />
            <span>
              <span className="block text-[0.82rem] font-medium text-charcoal">
                Show this plan on the website
              </span>
              <span className="mt-0.5 block text-[0.74rem] leading-relaxed text-muted-ink">
                Hidden plans stay in the database and in the welcome-email list, but do not appear
                on the storefront.
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.72rem] leading-relaxed text-muted-ink">
              {selected
                ? `Last saved ${selected.updatedAt ? new Date(selected.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}.`
                : "New plans are saved to the database immediately."}
            </p>
            <div className="flex items-center gap-3">
              {selected?.isActive ? (
                <Link
                  href={`/plans/${selected.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-[0.72rem] text-brand-blue underline underline-offset-2"
                >
                  View plan
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </Link>
              ) : null}
              <Button
                type="submit"
                size="lg"
                disabled={saving}
                className="h-11 shrink-0 gap-2 px-6 text-[0.7rem] uppercase tracking-[0.14em]"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden />
                )}
                {selectedId === "new" ? "Create plan" : "Save plan"}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </section>
  )
}
