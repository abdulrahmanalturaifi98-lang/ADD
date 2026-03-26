import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  calculateDailyGoals,
  Gender,
  ActivityLevel,
  WeightGoal,
} from "@/lib/healthCalc";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      password,
      gender,
      age,
      height,
      weight,
      activityLevel,
      weightGoal,
    } = body;

    // Validate name
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "الاسم مطلوب", errorKey: "nameRequired" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string" || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: "صيغة البريد الإلكتروني غير صحيحة", errorKey: "invalidEmail" },
        { status: 400 }
      );
    }

    // Validate password minimum length
    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        {
          error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل",
          errorKey: "passwordMin",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if email already exists
    console.log("[Register] Checking for existing user:", normalizedEmail);
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      console.log("[Register] Email already exists:", normalizedEmail);
      return NextResponse.json(
        {
          error: "البريد الإلكتروني مستخدم بالفعل",
          errorKey: "emailExists",
        },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Calculate goals if health data provided
    let dailyCalGoal = 2000;
    let dailyProtGoal = 150;
    let dailyCarbGoal = 250;
    let dailyFatGoal = 65;
    let onboarded = false;

    if (gender && age && height && weight && activityLevel && weightGoal) {
      try {
        const goals = calculateDailyGoals(
          gender as Gender,
          parseFloat(weight),
          parseFloat(height),
          parseInt(age),
          activityLevel as ActivityLevel,
          weightGoal as WeightGoal
        );
        dailyCalGoal = goals.calories;
        dailyProtGoal = goals.protein;
        dailyCarbGoal = goals.carbs;
        dailyFatGoal = goals.fat;
        onboarded = true;
      } catch (calcError) {
        console.error("[Register] Error calculating goals:", calcError);
        // Continue with defaults if calculation fails
      }
    }

    // Create user
    console.log("[Register] Creating user:", normalizedEmail);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        gender: gender || null,
        age: age ? parseInt(age) : null,
        height: height ? parseFloat(height) : null,
        currentWeight: weight ? parseFloat(weight) : null,
        activityLevel: activityLevel || null,
        weightGoal: weightGoal || null,
        dailyCalGoal,
        dailyProtGoal,
        dailyCarbGoal,
        dailyFatGoal,
        onboarded,
      },
    });

    console.log("[Register] User created successfully:", user.id);

    return NextResponse.json(
      { id: user.id, name: user.name, onboarded },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("[Register] Registration error:", error);

    // Handle Prisma unique constraint violation
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          error: "البريد الإلكتروني مستخدم بالفعل",
          errorKey: "emailExists",
        },
        { status: 409 }
      );
    }

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error("[Register] Full error:", errorMessage);

    return NextResponse.json(
      {
        error: "حدث خطأ في الخادم، حاول مرة أخرى",
        errorKey: "serverError",
        detail: process.env.NODE_ENV === "development" ? errorMessage : undefined,
      },
      { status: 500 }
    );
  }
}
