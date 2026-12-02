import "dotenv/config"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { and, eq, sql } from "drizzle-orm"
import { db, pool } from "../lib/db"
import {
  appUsers,
  emailCampaignRecipients,
  emailCampaigns,
  emailLogs,
  products,
  purchases,
  subscribers,
} from "../lib/db/schema"

const DAY = 24 * 60 * 60 * 1000

function daysAgo(days: number, hours = 0) {
  return new Date(Date.now() - days * DAY - hours * 60 * 60 * 1000)
}

const STUDENT_DESCRIPTION = `Seven days of straightforward cooking built around a student budget, a single pot and a shop you can carry home.

Each day gives you breakfast, lunch and dinner, with batch-cook notes so Monday's rice becomes Tuesday's lunch and nothing sits in the fridge forgotten. The recipes use ingredients you already know, priced for a real week rather than a dinner party.

The plan is yours to keep. Request it with your email, verify the one-time code, and open it whenever you need it.`

const SHOPPING_DESCRIPTION = `A calm, aisle-by-aisle list for the weekly shop, built to sit beside the Student Meal Plan.

It tells you what to buy, how much, and what to swap when the market is out of something. Quantities are written for one person and scale easily for two, with a short budget note so the shop does not run away from you.

Request it with your email and open the sample PDF from your plan library. No app, no subscription, no checkout.`

const SHOPPING_SUBJECT = "{{first_name}}, your Chef Temmie shopping list is ready"

const DEMO_CUSTOMERS = [
  { name: "Amara Okafor", email: "amara.okafor@example.com", platform: "Instagram", status: "active", days: 1, plans: ["chef-temmie-shopping-list-plan"] },
  { name: "Daniel Kalu", email: "daniel.kalu@example.com", platform: "TikTok", status: "active", days: 2, plans: ["chef-temmie-student-meal-plan"] },
  { name: "Priya Sharma", email: "priya.sharma@example.com", platform: "Instagram", status: "active", days: 3, plans: ["chef-temmie-student-meal-plan", "chef-temmie-shopping-list-plan"] },
  { name: "Tunde Adebayo", email: "tunde.adebayo@example.com", platform: "YouTube", status: "active", days: 5, plans: ["chef-temmie-shopping-list-plan"] },
  { name: "Zainab Bello", email: "zainab.bello@example.com", platform: "Instagram", status: "active", days: 8, plans: ["chef-temmie-student-meal-plan"] },
  { name: "Maya Ekong", email: "maya.ekong@example.com", platform: "Snapchat", status: "active", days: 11, plans: ["chef-temmie-shopping-list-plan"] },
  { name: "Chidi Nwosu", email: "chidi.nwosu@example.com", platform: "TikTok", status: "active", days: 14, plans: ["chef-temmie-student-meal-plan"] },
  { name: "Sarah Mensah", email: "sarah.mensah@example.com", platform: "All", status: "unsubscribed", days: 18, plans: ["chef-temmie-shopping-list-plan"] },
]

async function seed() {
  console.log("Loading demo catalogue...")

  const welcomeHtml = readFileSync(join(process.cwd(), "scripts/demo/shopping-welcome.html"), "utf8")

  await db
    .update(products)
    .set({
      description: STUDENT_DESCRIPTION,
      imageUrl: "/meal-plan-cover.png",
      fileUrl: "/downloads/chef-temmie-student-meal-plan-sample.pdf",
      isActive: true,
      updatedAt: new Date(),
    })
    .where(eq(products.slug, "chef-temmie-student-meal-plan"))

  await db
    .update(products)
    .set({
      description: SHOPPING_DESCRIPTION,
      imageUrl: "/chef-temmie-kitchen.jpg",
      fileUrl: "/downloads/chef-temmie-shopping-list-sample.pdf",
      isActive: true,
      welcomeEmailEnabled: true,
      welcomeEmailSubject: SHOPPING_SUBJECT,
      welcomeEmailHtml: welcomeHtml,
      updatedAt: new Date(),
    })
    .where(eq(products.slug, "chef-temmie-shopping-list-plan"))

  const catalogue = await db.select().from(products)
  const bySlug = new Map(catalogue.map((product) => [product.slug, product]))

  console.log("Loading demo customers, requests and email history...")

  for (const customer of DEMO_CUSTOMERS) {
    const createdAt = daysAgo(customer.days)

    const [user] = await db
      .insert(appUsers)
      .values({ fullName: customer.name, email: customer.email, createdAt, updatedAt: createdAt })
      .onConflictDoUpdate({
        target: appUsers.email,
        set: { fullName: customer.name, updatedAt: createdAt },
      })
      .returning()

    await db
      .insert(subscribers)
      .values({
        userId: user.id,
        email: customer.email,
        sourcePlatform: customer.platform,
        status: customer.status,
        createdAt,
        updatedAt: createdAt,
      })
      .onConflictDoUpdate({
        target: subscribers.email,
        set: {
          userId: user.id,
          sourcePlatform: customer.platform,
          status: customer.status,
          updatedAt: createdAt,
        },
      })

    for (const slug of customer.plans) {
      const product = bySlug.get(slug)
      if (!product) continue

      const purchaseAt = new Date(createdAt.getTime() + 4 * 60 * 1000)
      await db
        .insert(purchases)
        .values({
          userId: user.id,
          productId: product.id,
          email: customer.email,
          amount: product.price,
          currency: product.currency,
          status: "completed",
          createdAt: purchaseAt,
          updatedAt: purchaseAt,
        })
        .onConflictDoNothing()

      const emailType = product.welcomeEmailEnabled ? "welcome_email" : "purchase_confirmation"
      const [existingLog] = await db
        .select({ id: emailLogs.id })
        .from(emailLogs)
        .where(and(eq(emailLogs.email, customer.email), eq(emailLogs.type, emailType)))
        .limit(1)

      if (!existingLog) {
        await db.insert(emailLogs).values({
          email: customer.email,
          type: emailType,
          status: "sent",
          metadata: { planSlug: product.slug, demo: true },
          createdAt: new Date(purchaseAt.getTime() + 60 * 1000),
        })
      }
    }
  }

  const [existingCampaign] = await db
    .select({ id: emailCampaigns.id })
    .from(emailCampaigns)
    .where(eq(emailCampaigns.subject, "A quieter week of cooking"))
    .limit(1)

  if (!existingCampaign) {
    const campaignAt = daysAgo(6, 3)
    const [campaign] = await db
      .insert(emailCampaigns)
      .values({
        type: "meal_plan",
        subject: "A quieter week of cooking",
        body: "<h1>A quieter week of cooking</h1><p>Five dinners, one shop, and a little more time back.</p>",
        audience: "subscribers",
        status: "completed",
        recipientCount: 8,
        sentCount: 6,
        failedCount: 1,
        skippedCount: 1,
        createdBy: "demo@cheftemmie.com",
        createdAt: campaignAt,
        startedAt: new Date(campaignAt.getTime() + 60 * 1000),
        completedAt: new Date(campaignAt.getTime() + 18 * 60 * 1000),
      })
      .returning()

    await db.insert(emailCampaignRecipients).values(
      DEMO_CUSTOMERS.map((customer, index) => ({
        campaignId: campaign.id,
        email: customer.email,
        name: customer.name,
        status: index === 5 ? "failed" : index === 7 ? "skipped" : "sent",
        attempts: 1,
        lastError: index === 5 ? "Mailbox temporarily unavailable" : null,
        scheduledAt: new Date(campaignAt.getTime() + index * 30 * 1000),
        sentAt: index === 5 || index === 7 ? null : new Date(campaignAt.getTime() + index * 30 * 1000 + 5000),
        createdAt: campaignAt,
      })),
    )
  }

  const [counts] = await db
    .select({
      users: sql<number>`(select count(*)::int from app_users)`,
      purchases: sql<number>`(select count(*)::int from purchases)`,
      logs: sql<number>`(select count(*)::int from email_logs)`,
    })
    .from(appUsers)
    .limit(1)

  console.log("Demo data ready:", counts)
  console.log("Shopping list welcome email: enabled")
}

seed()
  .catch((error) => {
    console.error("Demo seed failed:", error)
    process.exit(1)
  })
  .finally(async () => {
    await pool.end()
  })
