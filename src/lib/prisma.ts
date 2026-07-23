import { PrismaClient } from "@prisma/client";

// Reuse a single client across hot reloads in dev. Backs the non-auth
// tables (games, reviews, forum) on Supabase's hosted Postgres via
// DATABASE_URL. Auth itself is handled by Supabase, not Prisma.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// A dropped/cold pooler connection surfaces as a transient error on
// serverless. Retry those once or twice so a log/vote isn't lost to a
// hiccup. Non-transient errors (validation, unique violations) rethrow
// immediately.
const TRANSIENT =
  /reach|timed?\s*out|timeout|connection|ECONNRESET|ECONNREFUSED|terminat|too many|closed|P1001|P1002|P1008|P1017|P2024/i;

export async function withDbRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      const msg = e instanceof Error ? e.message : String(e);
      if (i === tries - 1 || !TRANSIENT.test(msg)) throw e;
      await new Promise((r) => setTimeout(r, 250 * (i + 1)));
    }
  }
  throw lastErr;
}
