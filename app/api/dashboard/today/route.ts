export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTodayRange, calculateStreak } from "@/lib/dateUtils";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { start, end } = getTodayRange();

    // Get today's meals with items
    const meals = await prisma.meal.findMany({
      where: {
        userId,
        savedAt: {
          gte: start,
          lt: end,
        },
      },
      include: {
        items: true,
      },
      orderBy: {
        savedAt: "desc",
      },
    });

    // Calculate daily totals
    const totals = {
      calories: meals.reduce((sum, meal) => sum + meal.totalCal, 0),
      protein: meals.reduce((sum, meal) => sum + meal.totalProtein, 0),
      carb: meals.reduce((sum, meal) => sum + meal.totalCarb, 0),
      fat: meals.reduce((sum, meal) => sum + meal.totalFat, 0),
      fiber: meals.reduce((sum, meal) => sum + meal.totalFiber, 0),
    };

    // Get user goals
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        dailyCalGoal: true,
        dailyProtGoal: true,
        dailyCarbGoal: true,
        dailyFatGoal: true,
      },
    });

    // Calculate streak from all meal dates
    const allMealDates = await prisma.meal.findMany({
      where: { userId },
      select: { savedAt: true },
    });

    const streak = calculateStreak(allMealDates.map((m) => m.savedAt));

    return NextResponse.json({
      meals,
      totals,
      goals: {
        cal: user?.dailyCalGoal ?? 2000,
        protein: user?.dailyProtGoal ?? 150,
        carb: user?.dailyCarbGoal ?? 250,
        fat: user?.dailyFatGoal ?? 65,
      },
      streak,
      user: {
        name: user?.name ?? "",
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
