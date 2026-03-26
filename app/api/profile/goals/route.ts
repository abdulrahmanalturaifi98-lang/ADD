export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { dailyCalGoal, dailyProtGoal, dailyCarbGoal, dailyFatGoal } = body;

  if (
    !Number.isInteger(dailyCalGoal) ||
    !Number.isInteger(dailyProtGoal) ||
    !Number.isInteger(dailyCarbGoal) ||
    !Number.isInteger(dailyFatGoal) ||
    dailyCalGoal <= 0 ||
    dailyProtGoal <= 0 ||
    dailyCarbGoal <= 0 ||
    dailyFatGoal <= 0
  ) {
    return NextResponse.json(
      { error: "All goals must be positive integers" },
      { status: 400 }
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      dailyCalGoal,
      dailyProtGoal,
      dailyCarbGoal,
      dailyFatGoal,
    },
    select: {
      dailyCalGoal: true,
      dailyProtGoal: true,
      dailyCarbGoal: true,
      dailyFatGoal: true,
    },
  });

  return NextResponse.json(updatedUser);
}
