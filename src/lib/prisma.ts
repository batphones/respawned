import { PrismaClient } from "@prisma/client";

// Reuse a single client across hot reloads in dev. Backs the non-auth
// tables (games, reviews, forum) on Supabase's hosted Postgres via
// DATABASE_URL. Auth itself is handled by Supabase, not Prisma.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
