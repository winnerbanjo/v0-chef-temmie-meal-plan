"use client"

import { useEffect, useState } from "react"
import useSWR from "swr"
import { Loader2, MailCheck, Plus, Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { WELCOME_MERGE_TAGS } from "@/lib/welcome-email"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type WelcomeProduct = {
  id: number
  title: string
  slug: string
  isActive: boolean
  welcomeEmailEnabled: boolean
  welcomeEmailSubject: string | null
  welcomeEmailHtml: string | null
}

type WelcomeEmailsResponse = {
  products: WelcomeProduct[]
}

type EmailUsageResponse = {
  monthlyLimit: number
  used: number
  available: number
}

const TAG_LABELS: Record<string, string> = {
  "{{first_name}}": "Customer's first name",
  "{{plan_name}}": "Plan title",
  "{{email}}": "Customer's email",
  "{{access_link}}": "Link to their plan library",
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

export function AdminWelcomeEmails({ onManagePlans }: { onManagePlans?: () => void }) {
  const {
    data,
    isLoading,
    mutate: mutateWelcome,
  } = useSWR<WelcomeEmailsResponse>("/api/admin/welcome-emails", fetcher)
  const { data: emailUsage } = useSWR<EmailUsageResponse>("/api/admin/email-usage", fetcher)

  const products = data?.products ?? []
  const [productId, setProductId] = useState<number | null>(null)
  const [subject, setSubject] = useState("")
  const [html, setHtml] = useState("")
  const [enabled, setEnabled] = useState(false)
  const [saving, setSaving] = useState(false)

  const selected = products.find((product) => product.id === productId)

  useEffect(() => {
    if (productId !== null) return
    const first = products[0]
    if (!first) return
    setProductId(first.id)
    setSubject(first.welcomeEmailSubject ?? "")
    setHtml(first.welcomeEmailHtml ?? "")
    setEnabled(first.welcomeEmailEnabled)
  }, [productId, products])

  function selectProduct(product: WelcomeProduct) {
    setProductId(product.id)
    setSubject(product.welcomeEmailSubject ?? "")
    setHtml(product.welcomeEmailHtml ?? "")
    setEnabled(product.welcomeEmailEnabled)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (productId === null || saving) return
    if (enabled && (subject.trim().length < 3 || html.trim().length < 10)) {
      toast.error("Add a subject and HTML before turning this email on.")
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/admin/welcome-emails", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, subject: subject.trim(), html, enabled }),
      })
      const result = await res.json()
      if (!res.ok) {
        toast.error(result.error ?? "Could not save this email.")
        return
      }
      toast.success(
        enabled
          ? `Welcome email is on for ${result.product?.title ?? "this plan"}.`
          : "Welcome email saved and turned off.",
      )
      mutateWelcome()
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const previewHtml = html
    .split("{{first_name}}")
    .join("Amara")
    .split("{{plan_name}}")
    .join(selected?.title ?? "Chef Temmie Student Meal Plan")
    .split("{{email}}")
    .join("amara@example.com")
    .split("{{access_link}}")
    .join("https://cheftemmie.com/purchases")

  return (
    <section className="mt-6 grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
      <div className="h-fit border border-line bg-paper">
        <PanelHeading title="Connected plans" description="Each plan carries its own welcome email." />
        <div className="divide-y divide-line">
          {isLoading ? (
            <div className="py-14 text-center">
              <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-navy" />
            </div>
          ) : products.length ? (
            products.map((product) => {
              const active = product.id === productId
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => selectProduct(product)}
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
                      {product.title}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 inline-flex shrink-0 items-center gap-1.5 border px-1.5 py-0.5 text-[0.54rem] uppercase tracking-[0.12em]",
                        product.welcomeEmailEnabled
                          ? "border-brand-navy/20 bg-paper text-brand-navy"
                          : "border-line bg-paper text-muted-ink",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "h-1 w-1 rounded-full",
                          product.welcomeEmailEnabled ? "bg-brand-navy" : "bg-muted-ink/50",
                        )}
                      />
                      {product.welcomeEmailEnabled ? "On" : "Off"}
                    </span>
                  </span>
                  <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.12em] text-muted-ink">
                    {product.slug}
                    {product.isActive ? "" : " · inactive"}
                  </span>
                </button>
              )
            })
          ) : (
            <div className="px-4 py-10 text-center text-[0.82rem] text-muted-ink">
              <p>No plans yet. Add a plan and it will appear here.</p>
              {onManagePlans ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onManagePlans}
                  className="mt-3 gap-2 text-[0.62rem] uppercase tracking-[0.14em]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Add a plan
                </Button>
              ) : null}
            </div>
          )}
        </div>

        <div className="border-t border-line bg-mist px-4 py-4 text-[0.74rem] leading-relaxed text-muted-ink">
          <p className="flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.16em] text-brand-navy">
            <Send className="h-3.5 w-3.5" aria-hidden />
            How it sends
          </p>
          <ol className="mt-2.5 space-y-1.5">
            <li>1. Someone requests this plan.</li>
            <li>2. Access is granted.</li>
            <li>3. Their welcome email sends once, immediately.</li>
          </ol>
          <p className="mt-3">
            While this is on, it replaces the generic request confirmation. Repeat requests do not
            send it again.
          </p>
        </div>
      </div>

      <div className="min-w-0 space-y-6">
        <form onSubmit={save} className="border border-line bg-paper">
          <PanelHeading
            title="Welcome email"
            description={
              selected
                ? `Connected to ${selected.title}.`
                : "Choose a plan to connect an email."
            }
            meta={enabled ? "On" : "Off"}
          />

          <div className="space-y-5 p-4 sm:p-5">
            <label className="flex cursor-pointer items-start gap-3 border border-line bg-mist p-3.5">
              <Checkbox
                checked={enabled}
                onCheckedChange={(value) => setEnabled(Boolean(value))}
                className="mt-0.5"
              />
              <span>
                <span className="block text-[0.82rem] font-medium text-charcoal">
                  Send this email automatically
                </span>
                <span className="mt-0.5 block text-[0.74rem] leading-relaxed text-muted-ink">
                  Fires when the plan is first granted. It is a transactional send, not a campaign.
                </span>
              </span>
            </label>

            <div className="space-y-2">
              <Label htmlFor="welcome-subject">Subject</Label>
              <Input
                id="welcome-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Welcome to Chef Temmie — your shopping list is ready"
                maxLength={180}
                disabled={!selected}
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="welcome-html">Email HTML</Label>
                <span className="text-[0.58rem] uppercase tracking-[0.12em] text-muted-ink">
                  Client content, sent as written
                </span>
              </div>
              <Textarea
                id="welcome-html"
                rows={14}
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder={`<h1>Welcome, {{first_name}}</h1>\n<p>Your {{plan_name}} is ready.</p>\n<p><a href="{{access_link}}">Open my plans</a></p>`}
                spellCheck={false}
                disabled={!selected}
                className="min-h-64 font-mono text-[0.76rem] leading-relaxed"
              />
            </div>

            <div className="border border-line bg-mist p-3.5">
              <p className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                Merge tags
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                {WELCOME_MERGE_TAGS.map((tag) => (
                  <span key={tag} className="text-[0.72rem] text-muted-ink">
                    <code className="bg-paper px-1 py-0.5 font-mono text-[0.68rem] text-brand-navy">
                      {tag}
                    </code>{" "}
                    {TAG_LABELS[tag]}
                  </span>
                ))}
              </div>
              <p className="mt-2.5 text-[0.72rem] leading-relaxed text-muted-ink">
                The access link opens the plan library, where customers verify their email with a
                one-time code.
              </p>
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.72rem] leading-relaxed text-muted-ink">
                {emailUsage
                  ? `${emailUsage.used.toLocaleString()} of ${emailUsage.monthlyLimit.toLocaleString()} emails used this month.`
                  : "Transactional sends share the monthly Mailtrap allowance."}
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={!selected || saving}
                className="h-11 shrink-0 gap-2 px-6 text-[0.7rem] uppercase tracking-[0.14em]"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MailCheck className="h-4 w-4" aria-hidden />
                )}
                Save email
              </Button>
            </div>
          </div>
        </form>

        <div className="border border-line bg-paper">
          <PanelHeading
            title="Preview"
            description="Rendered with sample customer data. Links and scripts are disabled."
            meta={html.trim() ? "Sample" : "Empty"}
          />
          <div className="bg-mist p-4 sm:p-5">
            {html.trim() ? (
              <div className="mx-auto max-w-[660px] overflow-hidden border border-line bg-white shadow-sm">
                <iframe
                  title="Welcome email preview"
                  srcDoc={previewHtml}
                  sandbox=""
                  className="h-[560px] w-full"
                />
              </div>
            ) : (
              <div className="py-12 text-center text-[0.82rem] text-muted-ink">
                Add HTML to see a preview here.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
