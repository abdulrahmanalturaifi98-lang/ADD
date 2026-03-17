export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const checks: Record<string, string> = {};

  // Check env vars (show presence only, not values)
  checks.DATABASE_URL = process.env.DATABASE_URL ? `set (${process.env.DATABASE_URL.substring(0, 30)}...)` : "NOT SET";
  checks.AUTH_SECRET = process.env.AUTH_SECRET ? "set" : "NOT SET";
  checks.NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET ? "set" : "NOT SET";
  checks.AUTH_URL = process.env.AUTH_URL || "NOT SET";
  checks.NEXTAUTH_URL = process.env.NEXTAUTH_URL || "NOT SET";
  checks.RESEND_API_KEY = process.env.RESEND_API_KEY ? "set" : "NOT SET";
  checks.FROM_EMAIL = process.env.FROM_EMAIL || "NOT SET";
  checks.NODE_ENV = process.env.NODE_ENV || "unknown";
  checks.VERCEL = process.env.VERCEL || "NOT SET";
  checks.VERCEL_URL = process.env.VERCEL_URL || "NOT SET";

  // Test database connection
  try {
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    checks.database = `connected: ${JSON.stringify(result)}`;
  } catch (error: unknown) {
    const err = error as Error;
    checks.database = `FAILED: ${err.message}`;
  }

  return NextResponse.json(checks);
}
