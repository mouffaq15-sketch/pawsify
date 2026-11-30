import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required. Configure a PostgreSQL connection string.");
}

// A pooled Neon URL works in serverless runtimes; keep each function's pool small.
// Neon connection strings include sslmode=require. Local PostgreSQL needs no TLS.
const globalForDb = globalThis as typeof globalThis & { __pawsifyPool?: Pool };

export const pool =
  globalForDb.__pawsifyPool ??
  new Pool({
    connectionString: databaseUrl,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__pawsifyPool = pool;
}

export const db = drizzle(pool);
