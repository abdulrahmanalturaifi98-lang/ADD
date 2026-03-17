export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDateRange, getTodayRange } from "@/lib/dateUtils";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const dateParam = searchParams.get("date");

    const { start, end } = dateParam
      ? getDateRange(dateParam)
      : getTodayRange();

    const meals = await prisma.meal.findMany({
      where: {
        userId: session.user.id,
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

    return NextResponse.json(meals);
  } catch (error) {
    console.error("Error fetching meals:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { mealType, items, notes } = body;

    if (!mealType || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "mealType and items are required" },
        { status: 400 }
      );
    }

    // Calculate totals from items
    const totalCal = Math.round(
      items.reduce((sum: number, item: { calories: number }) => sum + item.calories, 0)
    );
    const totalProtein = items.reduce(
      (sum: number, item: { protein: number }) => sum + item.protein, 0
    );
    const totalCarb = items.reduce(
      (sum: number, item: { carb: number }) => sum + item.carb, 0
    );
    const totalFat = items.reduce(
      (sum: number, item: { fat: number }) => sum + item.fat, 0
    );
    const totalFiber = items.reduce(
      (sum: number, item: { fiber: number }) => sum + item.fiber, 0
    );

    const meal = await prisma.meal.create({
      data: {
        userId: session.user.id,
        mealType,
        totalCal,
        totalProtein,
        totalCarb,
        totalFat,
        totalFiber,
        notes: notes || null,
        items: {
          create: items.map(
            (item: {
              foodName: string;
              foodEmoji: string;
              category: string;
              amount: number;
              unit: string;
              calories: number;
              protein: number;
              carb: number;
              fat: number;
              fiber: number;
            }) => ({
              foodName: item.foodName,
              foodEmoji: item.foodEmoji,
              category: item.category,
              amount: item.amount,
              unit: item.unit,
              calories: item.calories,
              protein: item.protein,
              carb: item.carb,
              fat: item.fat,
              fiber: item.fiber,
            })
          ),
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json(meal, { status: 201 });
  } catch (error) {
    console.error("Error creating meal:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
