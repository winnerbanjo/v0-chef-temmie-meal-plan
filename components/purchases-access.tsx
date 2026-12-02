"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { BrandMark } from "@/components/site/brand-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

export function PurchasesAccess() {
  const router = useRouter()
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault()
    if (loading) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter the email address you used to request a plan.")
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/purchases/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Could not send your code. Try again.")
        return
      }
      setStep("otp")
      setOtp("")
      if (data.devOtp) {
        toast.info(`Preview mode: your code is ${data.devOtp}`, { duration: 10000 })
      } else {
        toast.success("We sent a 6-digit code to your email.")
      }
    } catch {
      setError("We could not reach the server. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  async function verifyOtp(e?: React.FormEvent) {
    e?.preventDefault()
    if (loading) return
    if (otp.length !== 6) {
      setError("Enter the full 6-digit code from your email.")
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/purchases/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Could not verify the code. Try again.")
        return
      }
      toast.success("Verified. Opening your plans…")
      router.push("/meal-plan")
    } catch {
      setError("We could not reach the server. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex-1 bg-ivory">
      <div className="shell py-12 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-4 w-4" />
              <p className="eyebrow text-terracotta">Plan access</p>
            </div>
            <h1 className="mt-6 text-[clamp(2.5rem,5.2vw,4rem)] leading-[0.99]">
              Your plans,
              <br />
              <span className="italic text-brand-blue">when you need them.</span>
            </h1>
            <p className="lead mt-6 max-w-sm">
              No passwords. We verify it is you with a one-time code, then open the plans linked to
              your email.
            </p>

            <ol className="mt-10 max-w-sm border-t border-brand-navy/15">
              {[
                { title: "Enter your email", body: "The same address you used for your request." },
                { title: "Use your code", body: "We email a six-digit code that lasts ten minutes." },
                { title: "Open your library", body: "Cook, shop, and come back any time." },
              ].map((item, i) => (
                <li key={item.title} className="flex gap-4 border-b border-brand-navy/15 py-4">
                  <span className="index-mark mt-0.5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-[0.9rem] text-charcoal">{item.title}</p>
                    <p className="mt-1 text-[0.8rem] leading-[1.55] text-muted-ink">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-line bg-paper">
              <div className="flex items-center justify-between border-b border-line px-6 py-4 sm:px-8">
                <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-brand-blue">
                  {step === "email" ? "01 — Identify yourself" : "02 — Enter your code"}
                </p>
                <p className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
                  Step {step === "email" ? "1" : "2"} of 2
                </p>
              </div>

              <div className="px-6 py-8 sm:px-8 sm:py-10">
                {step === "email" ? (
                  <form onSubmit={sendOtp} noValidate>
                    <h2 className="text-[1.75rem] leading-[1.1]">Where should we look?</h2>
                    <p className="mt-2 text-[0.9rem] leading-[1.65] text-muted-ink">
                      Enter the email you used when you requested a plan.
                    </p>

                    <div className="mt-7 space-y-2">
                      <Label htmlFor="access-email">Email address</Label>
                      <Input
                        id="access-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (error) setError(null)
                        }}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "access-error" : undefined}
                      />
                    </div>

                    {error ? (
                      <div
                        id="access-error"
                        role="alert"
                        className="mt-4 flex items-start gap-2.5 border border-destructive/25 bg-destructive/5 p-3 text-[0.82rem] leading-relaxed text-destructive"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        <p>{error}</p>
                      </div>
                    ) : null}

                    <Button
                      type="submit"
                      size="lg"
                      disabled={loading}
                      className="mt-6 h-12 w-full gap-2.5 text-[0.72rem] uppercase tracking-[0.16em]"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                          Sending your code…
                        </>
                      ) : (
                        <>
                          Send my code
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </>
                      )}
                    </Button>

                    <p className="mt-5 text-[0.76rem] leading-relaxed text-muted-ink">
                      No plan yet?{" "}
                      <Link href="/plans" className="text-brand-navy underline underline-offset-4">
                        Explore the collection
                      </Link>
                      .
                    </p>
                  </form>
                ) : (
                  <form onSubmit={verifyOtp} noValidate>
                    <h2 className="text-[1.75rem] leading-[1.1]">Check your inbox.</h2>
                    <p className="mt-2 text-[0.9rem] leading-[1.65] text-muted-ink">
                      We sent a six-digit code to <span className="text-charcoal">{email}</span>. It
                      expires in 10 minutes.
                    </p>

                    <div className="mt-7">
                      <Label htmlFor="access-otp" className="mb-3">
                        One-time code
                      </Label>
                      <InputOTP id="access-otp" maxLength={6} value={otp} onChange={setOtp}>
                        <InputOTPGroup>
                          {Array.from({ length: 6 }).map((_, i) => (
                            <InputOTPSlot key={i} index={i} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </div>

                    {error ? (
                      <div
                        role="alert"
                        className="mt-4 flex items-start gap-2.5 border border-destructive/25 bg-destructive/5 p-3 text-[0.82rem] leading-relaxed text-destructive"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        <p>{error}</p>
                      </div>
                    ) : null}

                    <Button
                      type="submit"
                      size="lg"
                      disabled={loading}
                      className="mt-6 h-12 w-full gap-2.5 text-[0.72rem] uppercase tracking-[0.16em]"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                          Verifying…
                        </>
                      ) : (
                        <>
                          Verify &amp; open my plans
                          <ArrowRight className="h-4 w-4" aria-hidden />
                        </>
                      )}
                    </Button>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.78rem]">
                      <button
                        type="button"
                        onClick={() => {
                          setStep("email")
                          setOtp("")
                          setError(null)
                        }}
                        className="inline-flex items-center gap-1.5 text-muted-ink transition-colors hover:text-brand-navy"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                        Change email
                      </button>
                      <button
                        type="button"
                        onClick={() => sendOtp()}
                        disabled={loading}
                        className="font-medium text-brand-navy transition-colors hover:text-brand-blue disabled:opacity-50"
                      >
                        Resend code
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <p className="mt-5 text-center text-[0.72rem] uppercase tracking-[0.14em] text-muted-ink">
              Your access stays linked to your email
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
