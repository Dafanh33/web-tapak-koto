import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export function hasRealDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL || "";
  if (!url) return false;
  if (url.includes("ep-tapak-koto-pooler") || url.includes("password@")) {
    return false;
  }
  return true;
}
