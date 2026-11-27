import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// The pool is created lazily on first query, so `next build` succeeds without a database
// and a missing DATABASE_URL only fails the requests that actually need it.
// A pooled Neon URL works in serverless runtimes; keep each function's pool small.
const globalForDb = globalThis as typeof globalThis & {
  __pawsifyPool?: Pool;
  __pawsifyDb?: NodePgDatabase;
};

function getDb(): NodePgDatabase {
  if (globalForDb.__pawsifyDb) return globalForDb.__pawsifyDb;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Configure a PostgreSQL connection string.");
  }
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    allowExitOnIdle: true,
  });
  globalForDb.__pawsifyPool = pool;
  globalForDb.__pawsifyDb = drizzle(pool);
  return globalForDb.__pawsifyDb;
}

export const db = new Proxy({} as NodePgDatabase, {
  get(_target, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
