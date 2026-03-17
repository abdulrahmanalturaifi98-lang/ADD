export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { weight } = body;

  if (typeof weight !== "number" || weight <= 0) {
    return NextResponse.json(
      { error: "Weight must be a positive number" },
      { status: 400 }
    );
  }

  const entry = await prisma.weightLog.create({
    data: {
      userId: session.user.id,
      weight,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const entries = await prisma.weightLog.findMany({
    where: { userId: session.user.id },
    orderBy: { loggedAt: "desc" },
    take: 10,
  });

  return NextResponse.json(entries);
}
