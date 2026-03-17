export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateDailyGoals, Gender, ActivityLevel, WeightGoal } from "@/lib/healthCalc";

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { gender, age, height, weight, activityLevel, weightGoal } = body;

    if (!gender || !age || !height || !weight || !activityLevel || !weightGoal) {
      return NextResponse.json({ error: "All health fields are required" }, { status: 400 });
    }

    const goals = calculateDailyGoals(
      gender as Gender,
      parseFloat(weight),
      parseFloat(height),
      parseInt(age),
      activityLevel as ActivityLevel,
      weightGoal as WeightGoal
    );

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        gender,
        age: parseInt(age),
        height: parseFloat(height),
        currentWeight: parseFloat(weight),
        activityLevel,
        weightGoal,
        dailyCalGoal: goals.calories,
        dailyProtGoal: goals.protein,
        dailyCarbGoal: goals.carbs,
        dailyFatGoal: goals.fat,
        onboarded: true,
      },
      select: {
        dailyCalGoal: true,
        dailyProtGoal: true,
        dailyCarbGoal: true,
        dailyFatGoal: true,
      },
    });

    return NextResponse.json({ goals: user });
  } catch (error) {
    console.error("Error updating health profile:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        gender: true,
        age: true,
        height: true,
        currentWeight: true,
        activityLevel: true,
        weightGoal: true,
        onboarded: true,
        dailyCalGoal: true,
        dailyProtGoal: true,
        dailyCarbGoal: true,
        dailyFatGoal: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Error fetching health profile:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
