"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { BrandMark } from "@/components/site/brand-mark"
import { PLATFORM_OPTIONS } from "@/lib/constants"
import { cn } from "@/lib/utils"

export type PlanOption = {
  slug: string
  name: string
  summary: string
  access: string
}

const NEXT_STEPS = [
  "We email you a confirmation of your request.",
  "You verify your email with a one-time code.",
  "Your plans open in your library, ready to use.",
]

type FieldErrors = Partial<Record<"fullName" | "email" | "platform" | "terms", string>>

export function PlanRequestFlow({
  plans,
  defaultPlan,
}: {
  plans: PlanOption[]
  defaultPlan: string
}) {
  const router = useRouter()
  const [planSlug, setPlanSlug] = useState(defaultPlan)
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [platform, setPlatform] = useState("")
  const [accepted, setAccepted] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const selectedPlan = plans.find((plan) => plan.slug === planSlug) ?? plans[0]
  const selectedIndex = plans.findIndex((plan) => plan.slug === selectedPlan.slug)
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (fullName.trim().length < 2) next.fullName = "Please enter your name."
    if (!email.trim()) next.email = "Please enter your email address."
    else if (!emailValid) next.email = "Enter a valid email address."
    if (!platform) next.platform = "Choose the platform where you found Chef Temmie."
    if (!accepted) next.terms = "Please accept the terms to continue."
    return next
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (loading) return
    setFormError(null)

    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          sourcePlatform: platform,
          planSlug,
          acceptedTerms: true,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFormError(data.error ?? "Something went wrong. Please try again.")
        return
      }
      router.push(`/success?plan=${encodeURIComponent(planSlug)}&email=${encodeURIComponent(email.trim())}`)
    } catch {
      setFormError("We could not reach the server. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      {/* Request summary */}
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <div className="border border-line bg-brand-navy p-6 text-white sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[0.58rem] uppercase tracking-[0.24em] text-white/50">
                Your request
              </p>
              <span className="text-[0.58rem] uppercase tracking-[0.24em] text-white/50">
                {String(selectedIndex + 1).padStart(2, "0")} / {String(plans.length).padStart(2, "0")}
              </span>
            </div>

            <p className="mt-10 font-heading text-[1.9rem] leading-[1.05]" aria-live="polite">
              {selectedPlan.name}
            </p>
            <p className="mt-4 text-[0.88rem] leading-[1.65] text-white/65">
              {selectedPlan.summary}
            </p>

            <div className="mt-6 flex items-center gap-2.5 border-t border-white/20 pt-4">
              <BrandMark className="h-3.5 w-3.5 text-ochre" />
              <p className="text-[0.6rem] uppercase tracking-[0.16em] text-white/65">
                {selectedPlan.access}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-ink">
              What happens next
            </p>
            <ol className="mt-4 space-y-4">
              {NEXT_STEPS.map((step, i) => (
                <li key={step} className="flex gap-4 text-[0.86rem] leading-[1.6] text-muted-ink">
                  <span className="index-mark mt-0.5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </aside>

      {/* Form */}
      <div className="lg:col-span-7 lg:col-start-6">
        <form onSubmit={handleSubmit} noValidate className="border border-line bg-paper">
          <div className="border-b border-line px-6 py-6 sm:px-9 sm:py-8">
            <h2 className="text-[1.7rem] leading-[1.1] sm:text-[2rem]">Tell us where to send it.</h2>
            <p className="mt-2 text-[0.92rem] leading-[1.65] text-muted-ink">
              Two plans, one short request. No payment details, no cart.
            </p>
          </div>

          <div className="space-y-9 px-6 py-8 sm:px-9 sm:py-10">
            {/* Details */}
            <fieldset className="space-y-5">
              <legend className="mb-5 flex w-full items-center justify-between border-b border-line pb-3">
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  01 — Your details
                </span>
                <span className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                  Required
                </span>
              </legend>

              <div className="space-y-2">
                <Label htmlFor="request-name">Full name</Label>
                <Input
                  id="request-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Jane Student"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }))
                  }}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? "request-name-error" : undefined}
                />
                {errors.fullName ? (
                  <p id="request-name-error" className="text-[0.78rem] text-destructive">
                    {errors.fullName}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="request-email">Email address</Label>
                <Input
                  id="request-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "request-email-error" : "request-email-hint"}
                />
                {errors.email ? (
                  <p id="request-email-error" className="text-[0.78rem] text-destructive">
                    {errors.email}
                  </p>
                ) : (
                  <p id="request-email-hint" className="text-[0.76rem] leading-relaxed text-muted-ink">
                    Your access is linked to this address. Use one you check regularly.
                  </p>
                )}
              </div>
            </fieldset>

            {/* Plan */}
            <fieldset className="space-y-4">
              <legend className="mb-5 flex w-full items-center justify-between border-b border-line pb-3">
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  02 — The plan
                </span>
                <span className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                  Choose one
                </span>
              </legend>

              <RadioGroup
                value={planSlug}
                onValueChange={setPlanSlug}
                aria-label="Choose a plan"
                className="gap-3"
              >
                {plans.map((plan) => {
                  const selected = plan.slug === planSlug
                  return (
                    <Label
                      key={plan.slug}
                      htmlFor={`plan-${plan.slug}`}
                      className={cn(
                        "flex cursor-pointer items-start gap-4 border p-4 transition-colors sm:p-5",
                        selected
                          ? "border-brand-blue bg-brand-blue-soft"
                          : "border-line bg-paper hover:border-brand-navy/40",
                      )}
                    >
                      <RadioGroupItem
                        id={`plan-${plan.slug}`}
                        value={plan.slug}
                        className="mt-1"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span className="text-[1.05rem] font-medium normal-case tracking-normal text-charcoal">
                            {plan.name}
                          </span>
                          <span className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                            {plan.access}
                          </span>
                        </span>
                        <span className="mt-1.5 line-clamp-2 block text-[0.82rem] font-normal normal-case leading-[1.6] tracking-normal text-muted-ink">
                          {plan.summary}
                        </span>
                      </span>
                    </Label>
                  )
                })}
              </RadioGroup>

              <p className="text-[0.76rem] leading-relaxed text-muted-ink">
                Want both? Submit this request, then request the other plan — each is granted
                separately.
              </p>
            </fieldset>

            {/* Platform */}
            <fieldset className="space-y-4">
              <legend className="mb-5 flex w-full items-center justify-between border-b border-line pb-3">
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  03 — Where you found us
                </span>
                <span className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                  Choose one
                </span>
              </legend>

              <RadioGroup
                value={platform}
                onValueChange={(value) => {
                  setPlatform(value)
                  if (errors.platform) setErrors((prev) => ({ ...prev, platform: undefined }))
                }}
                aria-label="Where did you find Chef Temmie?"
                aria-invalid={Boolean(errors.platform)}
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {PLATFORM_OPTIONS.map((option) => (
                  <Label
                    key={option}
                    htmlFor={`platform-${option}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 border p-3 text-[0.78rem] font-normal normal-case tracking-normal transition-colors",
                      platform === option
                        ? "border-brand-blue bg-brand-blue-soft text-charcoal"
                        : "border-line text-muted-ink hover:border-brand-navy/40",
                    )}
                  >
                    <RadioGroupItem id={`platform-${option}`} value={option} />
                    {option}
                  </Label>
                ))}
              </RadioGroup>
              {errors.platform ? (
                <p className="text-[0.78rem] text-destructive">{errors.platform}</p>
              ) : null}
            </fieldset>

            {/* Consent */}
            <div className="space-y-2 border-t border-line pt-6">
              <Label
                htmlFor="request-terms"
                className="flex cursor-pointer items-start gap-3.5 text-[0.82rem] font-normal normal-case leading-[1.65] tracking-normal text-muted-ink"
              >
                <Checkbox
                  id="request-terms"
                  checked={accepted}
                  onCheckedChange={(value) => {
                    setAccepted(value === true)
                    if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }))
                  }}
                  className="mt-0.5"
                  aria-invalid={Boolean(errors.terms)}
                  aria-describedby={errors.terms ? "request-terms-error" : undefined}
                />
                <span>
                  I agree to the terms and conditions and consent to receiving emails about this plan
                  and my access to it.
                </span>
              </Label>
              {errors.terms ? (
                <p id="request-terms-error" className="text-[0.78rem] text-destructive">
                  {errors.terms}
                </p>
              ) : null}
            </div>

            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-3 border border-destructive/25 bg-destructive/5 p-4 text-[0.85rem] leading-relaxed text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{formError}</p>
              </div>
            ) : null}

            <div>
              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="h-12 w-full gap-2.5 text-[0.72rem] font-medium uppercase tracking-[0.16em]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Sending your request…
                  </>
                ) : (
                  <>
                    Send my request
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </>
                )}
              </Button>
              <p className="mt-4 text-center text-[0.72rem] leading-relaxed text-muted-ink">
                No payment details required. If you already requested a plan,{" "}
                <Link href="/purchases" className="text-brand-navy underline underline-offset-4">
                  open your library
                </Link>
                .
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
