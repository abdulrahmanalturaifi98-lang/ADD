import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, password } = body;

    // Validate inputs
    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { error: "رابط غير صالح أو منتهي الصلاحية" },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" },
        { status: 400 }
      );
    }

    console.log("[ResetPassword] Looking up token...");

    // Find the reset token in the database
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken) {
      console.log("[ResetPassword] Token not found");
      return NextResponse.json(
        { error: "رابط غير صالح أو منتهي الصلاحية" },
        { status: 400 }
      );
    }

    if (resetToken.used) {
      console.log("[ResetPassword] Token already used");
      return NextResponse.json(
        { error: "تم استخدام هذا الرابط مسبقاً" },
        { status: 400 }
      );
    }

    if (resetToken.expiresAt < new Date()) {
      console.log("[ResetPassword] Token expired");
      return NextResponse.json(
        { error: "انتهت صلاحية الرابط، اطلب رابطاً جديداً" },
        { status: 400 }
      );
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(password, 12);

    // Update user password and mark token as used in a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { token },
        data: { used: true },
      }),
    ]);

    console.log("[ResetPassword] Password reset successful for user:", resetToken.userId);

    return NextResponse.json(
      { message: "تم تغيير كلمة المرور بنجاح" },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ResetPassword] Error:", error);
    return NextResponse.json(
      { error: "حدث خطأ في الخادم، حاول مرة أخرى" },
      { status: 500 }
    );
  }
}
