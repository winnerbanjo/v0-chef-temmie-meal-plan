"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react"
import { Logo } from "@/components/site/logo"
import { BrandMark } from "@/components/site/brand-mark"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AdminLogin() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Those credentials do not match.")
        return
      }
      router.refresh()
    } catch {
      setError("We could not reach the server. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-mist">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-2">
        <aside className="relative hidden flex-col justify-between bg-brand-navy p-12 lg:flex">
          <Logo tone="light" />

          <div>
            <BrandMark className="h-6 w-6" />
            <p className="mt-8 max-w-md font-heading text-[2.4rem] leading-[1.08] text-white">
              The studio behind the plans.
            </p>
            <p className="mt-5 max-w-sm text-[0.92rem] leading-[1.7] text-white/65">
              Customers, plan requests and email campaigns — in one quiet workspace, in the same
              brand as the site.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-white/20 pt-6 text-[0.58rem] uppercase tracking-[0.2em] text-white/50">
            <span>Chef Temmie · Internal</span>
            <span>Restricted access</span>
          </div>
        </aside>

        <main className="flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-sm">
            <div className="lg:hidden">
              <Logo />
            </div>

            <div className="mt-10 lg:mt-0">
              <div className="flex items-center gap-2.5">
                <Lock className="h-3.5 w-3.5 text-brand-blue" aria-hidden />
                <p className="eyebrow text-brand-blue">Studio access</p>
              </div>
              <h1 className="mt-5 text-[2.2rem] leading-[1.02] sm:text-[2.5rem]">
                Sign in to the studio.
              </h1>
              <p className="mt-3 text-[0.9rem] leading-[1.65] text-muted-ink">
                Authorized creators only. Sessions are encrypted and expire after 24 hours.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@cheftemmie.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError(null)
                  }}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "admin-error" : undefined}
                  required
                />
              </div>

              {error ? (
                <div
                  id="admin-error"
                  role="alert"
                  className="flex items-start gap-2.5 border border-destructive/25 bg-destructive/5 p-3 text-[0.82rem] leading-relaxed text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <p>{error}</p>
                </div>
              ) : null}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="h-12 w-full gap-2.5 text-[0.72rem] uppercase tracking-[0.16em]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.16em] text-muted-ink transition-colors hover:text-brand-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to cheftemmie.com
            </Link>
          </div>
        </main>
      </div>
    </div>
  )
}
