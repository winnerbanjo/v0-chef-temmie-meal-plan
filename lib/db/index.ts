import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  pool?: Pool;
  db?: ReturnType<typeof createDatabase>;
};

function createPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const connectionString = process.env.DATABASE_URL
  const isLocal =
    /localhost|127\.0\.0\.1/.test(connectionString) || /sslmode=disable/.test(connectionString)

  const pool = new Pool({
    connectionString,

    // Local development Postgres usually has no TLS; hosted Postgres does.
    ssl: isLocal ? false : { rejectUnauthorized: false },

    // Do not allow too many connections from Next.js
    max: 5,

    // Close idle clients after 30 seconds
    idleTimeoutMillis: 30_000,

    // Fail faster instead of hanging forever
    connectionTimeoutMillis: 10_000,
  });

  pool.on("error", (err) => {
    console.error("[POSTGRES_POOL_ERROR]", {
      message: err.message,
      code: (err as any).code,
      errno: (err as any).errno,
      syscall: (err as any).syscall,
      stack: err.stack,
    });
  });

  return pool;
}

function getPool(): Pool {
  if (!globalForDb.pool) {
    globalForDb.pool = createPool();
  }
  return globalForDb.pool;
}

function createDatabase() {
  return drizzle(getPool(), { schema });
}

function getDb(): ReturnType<typeof createDatabase> {
  if (!globalForDb.db) {
    globalForDb.db = createDatabase();
  }
  return globalForDb.db;
}

/**
 * Both the pool and the Drizzle client are created on first use rather than at
 * import time, so marketing pages and builds do not need a database. Any query
 * still fails loudly when DATABASE_URL is missing or the database is down.
 */
export const pool = new Proxy({} as Pool, {
  get(_target, property) {
    const instance = getPool();
    const value = Reflect.get(instance, property);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db = new Proxy({} as ReturnType<typeof createDatabase>, {
  get(_target, property) {
    const instance = getDb();
    const value = Reflect.get(instance, property);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
