#!/usr/bin/env node
/**
 * Brings the database schema in line with lib/db/schema.ts during a Vercel build.
 *
 * The repository has no Drizzle migration history (the schema was created with
 * `drizzle-kit push`), so this diffs the live database against the schema and
 * applies whatever is missing — tables, columns and indexes.
 *
 * Runs only for a production deployment: preview builds must never touch the
 * production database. Set FORCE_DB_MIGRATE=1 to run it by hand, e.g.
 *   DATABASE_URL="postgres://..." FORCE_DB_MIGRATE=1 node scripts/migrate-deploy.mjs
 *
 * Runs without --force by default, so a statement that could destroy data stops
 * the build instead of being applied silently. A build has no terminal, so such
 * a push aborts at its confirmation prompt without changing anything. Set
 * DB_SYNC_ALLOW_DATA_LOSS=1 to approve those statements for one deployment
 * (used when retiring a table that no code references any more).
 */
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { join } from "node:path"

const vercelEnv = process.env.VERCEL_ENV
const forced = process.env.FORCE_DB_MIGRATE === "1"

if (vercelEnv !== "production" && !forced) {
  console.log(`[db] Skipping schema sync (VERCEL_ENV=${vercelEnv ?? "unset"}).`)
  process.exit(0)
}

// Vercel supplies DATABASE_URL as an environment variable. Locally it lives in
// .env, which drizzle-kit reads on its own, so either source is acceptable.
if (!process.env.DATABASE_URL && !existsSync(join(process.cwd(), ".env"))) {
  console.error("[db] DATABASE_URL is not set — cannot sync the schema.")
  process.exit(1)
}

const allowDataLoss = process.env.DB_SYNC_ALLOW_DATA_LOSS === "1"

if (allowDataLoss) {
  console.warn("[db] DB_SYNC_ALLOW_DATA_LOSS=1 — destructive statements will be applied.")
}

console.log("[db] Syncing database schema with lib/db/schema.ts…")

const result = spawnSync(
  "npx",
  ["drizzle-kit", "push", "--verbose", ...(allowDataLoss ? ["--force"] : [])],
  {
    stdio: "inherit",
    env: process.env,
  },
)

if (result.error) {
  console.error("[db] Could not run drizzle-kit:", result.error.message)
  process.exit(1)
}

if (result.status !== 0) {
  console.error(
    "[db] Schema sync failed. If the log above shows a data-loss statement waiting for " +
      "confirmation, this build had no terminal to answer it: apply that change once by hand, " +
      "or redeploy with DB_SYNC_ALLOW_DATA_LOSS=1 if the data is expendable.",
  )
  process.exit(result.status ?? 1)
}

console.log("[db] Schema is in sync.")
