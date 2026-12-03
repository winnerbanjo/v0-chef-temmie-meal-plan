"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MailCheck,
  Package,
  ShoppingBag,
  UserCheck,
  Users,
} from "lucide-react"
import { toast } from "sonner"
import { Logo } from "@/components/site/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { AdminPlans } from "@/components/admin-plans"
import { AdminWelcomeEmails } from "@/components/admin-welcome-emails"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Pagination = {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

type UsersResponse = {
  users: Array<{
    id: number
    fullName: string
    email: string
    createdAt: string | null
    platform: string | null
    subscriberStatus: string | null
  }>
  pagination: Pagination
}

type PurchasesResponse = {
  purchases: Array<{
    id: number
    email: string
    product: string | null
    status: string
    amount: number
    currency: string
    createdAt: string | null
  }>
  pagination: Pagination
}

type EmailUsageResponse = {
  month: string
  monthlyLimit: number
  used: number
  safetyBuffer: number
  available: number
  eligibleSubscriberCount: number
}

type CampaignsResponse = {
  campaigns: Array<{
    id: number
    subject: string
    status: string
    recipient_count: number
    sent_count: number
    failed_count: number
    skipped_count: number
    created_by: string
    created_at: string | null
    started_at: string | null
    completed_at: string | null
  }>
}


function fmtDate(value: string | null) {
  if (!value) return "—"
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function fmtMoney(amount: number, currency: string) {
  if (amount === 0) return "Free"
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100)
}

const STAT_CARDS = [
  { key: "totalUsers", label: "Customers", icon: Users },
  { key: "totalSubscribers", label: "Subscribers", icon: UserCheck },
  { key: "totalPurchases", label: "Plan requests", icon: ShoppingBag },
  { key: "totalEmailsSent", label: "Emails sent", icon: Mail },
  { key: "totalOtpVerifications", label: "Verifications", icon: KeyRound },
] as const

const SECTIONS = [
  { key: "users", label: "Customers", icon: Users, hint: "Who you are cooking for" },
  { key: "purchases", label: "Requests", icon: ShoppingBag, hint: "Access granted, by plan" },
  { key: "plans", label: "Plans", icon: Package, hint: "Catalogue, files and images" },
  { key: "campaigns", label: "Campaigns", icon: Mail, hint: "Email delivery" },
  {
    key: "welcome",
    label: "Welcome emails",
    icon: MailCheck,
    hint: "One transactional email, sent the moment a plan is granted",
  },
] as const

type SectionKey = (typeof SECTIONS)[number]["key"]

function PaginationControls({
  pagination,
  onPageChange,
  isLoading,
}: {
  pagination?: Pagination
  onPageChange: (page: number) => void
  isLoading?: boolean
}) {
  const page = pagination?.page ?? 1
  const pageSize = pagination?.pageSize ?? PAGE_SIZE
  const total = pagination?.total ?? 0
  const totalPages = pagination?.totalPages ?? 1
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-[0.7rem] text-muted-ink sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <span className="uppercase tracking-[0.12em]">
        {start}–{end} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={isLoading || page <= 1}
          aria-label="Previous page"
          className="gap-1.5"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Previous
        </Button>
        <span className="min-w-20 text-center text-[0.65rem] uppercase tracking-[0.12em]">
          Page {page} / {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={isLoading || page >= totalPages}
          aria-label="Next page"
          className="gap-1.5"
        >
          Next
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Button>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string | null }) {
  const label = status ?? "none"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-1 text-[0.58rem] font-medium uppercase tracking-[0.12em]",
        label === "active" || label === "completed" || label === "sent"
          ? "border-brand-navy/20 bg-brand-blue-soft text-brand-navy"
          : label === "queued" || label === "sending"
            ? "border-brand-blue/25 bg-brand-blue-soft text-brand-blue"
            : label === "paused"
              ? "border-terracotta/30 bg-terracotta-soft text-terracotta"
              : "border-line bg-mist text-muted-ink",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "h-1 w-1 rounded-full",
          label === "active" || label === "completed" || label === "sent"
            ? "bg-brand-navy"
            : label === "queued" || label === "sending"
              ? "bg-brand-blue"
              : label === "paused"
                ? "bg-terracotta"
                : "bg-muted-ink",
        )}
      />
      {label}
    </span>
  )
}

function PanelHeading({ title, description, meta }: { title: string; description: string; meta?: string }) {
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

export function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState<SectionKey>("users")
  const [usersPage, setUsersPage] = useState(1)
  const [purchasesPage, setPurchasesPage] = useState(1)
  const { data: stats } = useSWR<Record<string, number>>("/api/admin/stats", fetcher)
  const { data: usersData, isLoading: usersLoading } = useSWR<UsersResponse>(
    `/api/admin/users?page=${usersPage}&pageSize=${PAGE_SIZE}`,
    fetcher,
  )
  const { data: purchasesData, isLoading: purchasesLoading } = useSWR<PurchasesResponse>(
    `/api/admin/purchases?page=${purchasesPage}&pageSize=${PAGE_SIZE}`,
    fetcher,
  )
  const { data: emailUsage, mutate: mutateEmailUsage } = useSWR<EmailUsageResponse>("/api/admin/email-usage", fetcher)
  const {
    data: campaignsData,
    isLoading: campaignsLoading,
    mutate: mutateCampaigns,
  } = useSWR<CampaignsResponse>("/api/admin/email-campaigns", fetcher)

  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [queueing, setQueueing] = useState(false)
  const [campaignActionId, setCampaignActionId] = useState<number | null>(null)


  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" })
    router.refresh()
  }

  async function queueCampaign(e: React.FormEvent) {
    e.preventDefault()
    if (queueing) return
    setQueueing(true)
    try {
      const res = await fetch("/api/admin/email-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), body: body.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? "Failed to queue campaign.")
        return
      }
      toast.success(`Campaign queued for ${data.recipientCount} recipient(s).`)
      setSubject("")
      setBody("")
      mutateCampaigns()
      mutateEmailUsage()
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setQueueing(false)
    }
  }

  async function campaignAction(campaignId: number, action: "cancel" | "resume") {
    setCampaignActionId(campaignId)
    try {
      const res = await fetch(`/api/admin/email-campaigns/${campaignId}/${action}`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? `Could not ${action} campaign.`)
        return
      }
      toast.success(data.message ?? `Campaign ${action}ed.`)
      mutateCampaigns()
      mutateEmailUsage()
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setCampaignActionId(null)
    }
  }

  const currentSection = SECTIONS.find((section) => section.key === activeSection)
  const campaignRecipientCount = emailUsage?.eligibleSubscriberCount ?? 0
  const campaignAllowed = campaignRecipientCount > 0 && campaignRecipientCount <= (emailUsage?.available ?? 0)
  const campaignReady = subject.trim().length >= 3 && body.trim().length >= 10 && campaignAllowed
  const activeCampaign = campaignsData?.campaigns?.find((campaign) =>
    ["queued", "sending"].includes(campaign.status),
  )

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden h-4 w-px bg-line sm:block" aria-hidden />
            <span className="hidden text-[0.58rem] uppercase tracking-[0.22em] text-muted-ink sm:inline">
              Studio
            </span>
          </div>
          <div className="flex items-center gap-5 text-[0.62rem] uppercase tracking-[0.14em]">
            <Link href="/" className="hidden text-muted-ink transition-colors hover:text-brand-navy sm:inline">
              View site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-brand-navy transition-colors hover:text-brand-blue"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        <aside className="border-b border-line bg-paper px-5 py-4 lg:min-h-[calc(100vh-64px)] lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
          <p className="text-[0.56rem] uppercase tracking-[0.22em] text-muted-ink">Workspace</p>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {SECTIONS.map((section) => {
              const Icon = section.icon
              const selected = activeSection === section.key
              return (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => setActiveSection(section.key)}
                  className={cn(
                    "flex min-w-fit items-center gap-2.5 border-l-2 px-3 py-2.5 text-left transition-colors lg:min-w-0 lg:px-3",
                    selected
                      ? "border-brand-blue bg-brand-blue-soft text-brand-navy"
                      : "border-transparent text-muted-ink hover:bg-mist hover:text-charcoal",
                  )}
                  aria-current={selected ? "page" : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="text-[0.78rem] font-medium">{section.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="mt-8 hidden border-t border-line pt-5 lg:block">
            <p className="text-[0.56rem] uppercase tracking-[0.18em] text-muted-ink">Signed in</p>
            <p className="mt-1.5 truncate text-[0.75rem] text-charcoal">{adminEmail}</p>
            <p className="mt-4 text-[0.7rem] leading-relaxed text-muted-ink">
              Access is limited to the brand. Sessions expire after 24 hours.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-5 py-8 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.58rem] uppercase tracking-[0.22em] text-brand-blue">
                Chef Temmie · Studio
              </p>
              <h1 className="mt-3 text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.02]">
                {currentSection?.label}
              </h1>
              <p className="mt-2 text-[0.82rem] text-muted-ink">{currentSection?.hint}</p>
            </div>
            <p className="text-[0.58rem] uppercase tracking-[0.16em] text-muted-ink">
              {emailUsage?.month ?? "This month"}
            </p>
          </div>

          <section className="mt-6 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 xl:grid-cols-5">
            {STAT_CARDS.map((card) => {
              const Icon = card.icon
              const value = stats?.[card.key]
              return (
                <div key={card.key} className="bg-paper p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.56rem] uppercase tracking-[0.14em] text-muted-ink">{card.label}</p>
                    <Icon className="h-3.5 w-3.5 text-brand-navy/50" aria-hidden />
                  </div>
                  <p className="mt-4 font-heading text-[1.9rem] leading-none text-brand-navy">
                    {value === undefined ? "—" : value.toLocaleString()}
                  </p>
                </div>
              )
            })}
          </section>

          {activeSection === "users" ? (
            <section className="mt-6 border border-line bg-paper">
              <PanelHeading
                title="Customers"
                description="Registered customers and subscriber status."
                meta={`${usersData?.pagination?.total ?? 0} total`}
              />
              <Table>
                <TableHeader>
                  <TableRow className="border-line hover:bg-transparent">
                    <TableHead className="h-10 px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Name</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Email</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Platform</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Subscriber</TableHead>
                    <TableHead className="px-4 text-right text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-16 text-center">
                        <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-navy" />
                      </TableCell>
                    </TableRow>
                  ) : usersData?.users?.length ? (
                    usersData.users.map((u) => (
                      <TableRow key={u.id} className="border-line hover:bg-mist">
                        <TableCell className="px-4 py-4 font-medium text-charcoal sm:px-5">{u.fullName}</TableCell>
                        <TableCell className="px-4 py-4 text-[0.8rem] text-muted-ink sm:px-5">{u.email}</TableCell>
                        <TableCell className="px-4 py-4 text-[0.8rem] text-muted-ink sm:px-5">{u.platform ?? "—"}</TableCell>
                        <TableCell className="px-4 py-4 sm:px-5">
                          <StatusBadge status={u.subscriberStatus} />
                        </TableCell>
                        <TableCell className="px-4 py-4 text-right text-[0.8rem] text-muted-ink sm:px-5">
                          {fmtDate(u.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="py-16 text-center text-[0.85rem] text-muted-ink">
                        No customers yet. Requests will appear here.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationControls
                pagination={usersData?.pagination}
                onPageChange={setUsersPage}
                isLoading={usersLoading}
              />
            </section>
          ) : null}

          {activeSection === "purchases" ? (
            <section className="mt-6 border border-line bg-paper">
              <PanelHeading
                title="Plan requests"
                description="Access granted for each plan, and its status."
                meta={`${purchasesData?.pagination?.total ?? 0} total`}
              />
              <Table>
                <TableHeader>
                  <TableRow className="border-line hover:bg-transparent">
                    <TableHead className="h-10 px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Email</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Plan</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Status</TableHead>
                    <TableHead className="px-4 text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Amount</TableHead>
                    <TableHead className="px-4 text-right text-[0.56rem] uppercase tracking-[0.16em] sm:px-5">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchasesLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-16 text-center">
                        <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-navy" />
                      </TableCell>
                    </TableRow>
                  ) : purchasesData?.purchases?.length ? (
                    purchasesData.purchases.map((p) => (
                      <TableRow key={p.id} className="border-line hover:bg-mist">
                        <TableCell className="px-4 py-4 text-[0.8rem] text-muted-ink sm:px-5">{p.email}</TableCell>
                        <TableCell className="px-4 py-4 font-medium text-charcoal sm:px-5">{p.product ?? "—"}</TableCell>
                        <TableCell className="px-4 py-4 sm:px-5">
                          <StatusBadge status={p.status} />
                        </TableCell>
                        <TableCell className="px-4 py-4 text-[0.8rem] text-muted-ink sm:px-5">
                          {fmtMoney(p.amount, p.currency)}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-right text-[0.8rem] text-muted-ink sm:px-5">
                          {fmtDate(p.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="py-16 text-center text-[0.85rem] text-muted-ink">
                        No plan requests yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <PaginationControls
                pagination={purchasesData?.pagination}
                onPageChange={setPurchasesPage}
                isLoading={purchasesLoading}
              />
            </section>
          ) : null}

          {activeSection === "plans" ? <AdminPlans /> : null}

          {activeSection === "campaigns" ? (
            <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(380px,0.9fr)]">
              <form onSubmit={queueCampaign} className="border border-line bg-paper">
                <PanelHeading
                  title="Queue a plan campaign"
                  description="Campaigns are queued first. The cron worker sends a small Mailtrap batch each minute."
                />

                <div className="p-4 sm:p-5">
                  <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
                    {[
                      { label: "Monthly allowance", value: emailUsage?.monthlyLimit },
                      { label: "Used this month", value: emailUsage?.used },
                      { label: "Safety buffer", value: emailUsage?.safetyBuffer },
                      { label: "Available", value: emailUsage?.available },
                      { label: "Eligible subscribers", value: campaignRecipientCount },
                      { label: "This campaign", value: campaignRecipientCount },
                    ].map((item) => (
                      <div key={item.label} className="bg-paper p-3">
                        <p className="text-[0.54rem] uppercase tracking-[0.12em] text-muted-ink">
                          {item.label}
                        </p>
                        <p className="mt-2 font-heading text-[1.35rem] leading-none text-brand-navy">
                          {item.value === undefined ? "—" : item.value.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div
                    className={cn(
                      "mt-4 border p-3 text-[0.78rem] leading-relaxed",
                      campaignAllowed
                        ? "border-brand-navy/20 bg-brand-blue-soft text-brand-navy"
                        : "border-destructive/25 bg-destructive/5 text-destructive",
                    )}
                  >
                    {campaignAllowed
                      ? "Allowed. This campaign fits within the remaining monthly allowance."
                      : "Not enough monthly email allowance. Reduce the audience or upgrade the Mailtrap plan."}
                  </div>

                  {activeCampaign ? (
                    <div className="mt-4 border border-line bg-mist p-3 text-[0.78rem] leading-relaxed text-muted-ink">
                      Campaign #{activeCampaign.id} is currently {activeCampaign.status}. Only one
                      queued or sending campaign is allowed at a time.
                    </div>
                  ) : null}

                  <div className="mt-5 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaign-subject">Subject</Label>
                      <Input
                        id="campaign-subject"
                        placeholder="Your next student meal plan is ready"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        disabled={Boolean(activeCampaign)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="campaign-body">HTML content</Label>
                      <Textarea
                        id="campaign-body"
                        rows={10}
                        placeholder="<h1>This week's meal plan</h1><p>Write the meal plan email body here.</p>"
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        disabled={Boolean(activeCampaign)}
                      />
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      disabled={!campaignReady || queueing || Boolean(activeCampaign)}
                      className="h-11 w-full gap-2 text-[0.7rem] uppercase tracking-[0.14em]"
                    >
                      {queueing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                      Queue campaign
                    </Button>
                  </div>
                </div>
              </form>

              <div className="border border-line bg-paper">
                <PanelHeading
                  title="Campaign history"
                  description="Queued campaigns and delivery progress."
                  meta={`${campaignsData?.campaigns?.length ?? 0} campaigns`}
                />
                <div className="divide-y divide-line">
                  {campaignsLoading ? (
                    <div className="py-16 text-center">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-navy" />
                    </div>
                  ) : campaignsData?.campaigns?.length ? (
                    campaignsData.campaigns.map((campaign) => (
                      <div key={campaign.id} className="px-4 py-4 sm:px-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-[0.85rem] font-medium text-charcoal">
                              {campaign.subject}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.65rem] text-muted-ink">
                              <span>{campaign.recipient_count.toLocaleString()} recipients</span>
                              <span>{campaign.sent_count.toLocaleString()} sent</span>
                              <span>{campaign.failed_count.toLocaleString()} failed</span>
                              <span>{campaign.skipped_count.toLocaleString()} skipped</span>
                              <span>{fmtDate(campaign.created_at)}</span>
                            </div>
                          </div>
                          <StatusBadge status={campaign.status} />
                        </div>
                        {campaign.status === "paused" || campaign.status === "queued" || campaign.status === "sending" ? (
                          <div className="mt-3 flex gap-2">
                            {campaign.status === "paused" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={campaignActionId === campaign.id}
                                onClick={() => campaignAction(campaign.id, "resume")}
                              >
                                Resume
                              </Button>
                            ) : null}
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={campaignActionId === campaign.id}
                              onClick={() => campaignAction(campaign.id, "cancel")}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : null}
                        <div className="mt-3 h-1 overflow-hidden bg-line">
                          <div
                            className="h-full bg-brand-blue"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  ((campaign.sent_count + campaign.failed_count + campaign.skipped_count) /
                                    Math.max(1, campaign.recipient_count)) *
                                    100,
                                ),
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-16 text-center text-[0.85rem] text-muted-ink">
                      No campaigns queued yet.
                    </div>
                  )}
                </div>
              </div>
            </section>
          ) : null}

          {activeSection === "welcome" ? (
            <AdminWelcomeEmails onManagePlans={() => setActiveSection("plans")} />
          ) : null}
        </main>
      </div>
    </div>
  )
}
