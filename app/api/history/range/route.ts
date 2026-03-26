export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { startOfDay } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");

    if (!startParam || !endParam) {
      return NextResponse.json(
        { error: "start and end query parameters are required (YYYY-MM-DD)" },
        { status: 400 }
      );
    }

    const startDate = startOfDay(new Date(startParam));
    const endDate = new Date(startOfDay(new Date(endParam)));
    endDate.setDate(endDate.getDate() + 1); // Include the end date fully

    // Get all meals in the date range with items
    const meals = await prisma.meal.findMany({
      where: {
        userId: session.user.id,
        savedAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      include: {
        items: true,
      },
      orderBy: {
        savedAt: "desc",
      },
    });

    // Group by date and calculate daily totals
    const dailyMap = new Map<
      string,
      {
        totalCal: number;
        totalProtein: number;
        totalCarb: number;
        totalFat: number;
        mealCount: number;
      }
    >();

    for (const meal of meals) {
      const dateKey = format(meal.savedAt, "yyyy-MM-dd");

      const existing = dailyMap.get(dateKey) || {
        totalCal: 0,
        totalProtein: 0,
        totalCarb: 0,
        totalFat: 0,
        mealCount: 0,
      };

      existing.totalCal += meal.totalCal;
      existing.totalProtein += meal.totalProtein;
      existing.totalCarb += meal.totalCarb;
      existing.totalFat += meal.totalFat;
      existing.mealCount += 1;

      dailyMap.set(dateKey, existing);
    }

    const dailyTotals = Array.from(dailyMap.entries())
      .map(([date, data]) => ({
        date,
        totalCal: data.totalCal,
        totalProtein: data.totalProtein,
        totalCarb: data.totalCarb,
        totalFat: data.totalFat,
        mealCount: data.mealCount,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      dailyTotals,
      meals,
    });
  } catch (error) {
    console.error("Error fetching history range:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
