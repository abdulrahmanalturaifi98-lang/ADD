import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";

// Generic success message (never reveal whether email exists)
const GENERIC_MESSAGE =
  "إذا كان البريد الإلكتروني مسجلاً، ستصلك رسالة تحتوي على رابط لتغيير كلمة المرور.";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json({ message: GENERIC_MESSAGE }, { status: 200 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    console.log("[ForgotPassword] Request for:", normalizedEmail);

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    // Always return generic 200 to not reveal if email exists
    if (!user) {
      console.log("[ForgotPassword] No user found for:", normalizedEmail);
      return NextResponse.json({ message: GENERIC_MESSAGE }, { status: 200 });
    }

    // Generate reset token
    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Save token to database
    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt,
      },
    });
    console.log("[ForgotPassword] Token created for user:", user.id);

    // Send reset email
    try {
      await sendPasswordResetEmail(user.email, token, user.name);
      console.log("[ForgotPassword] Reset email sent successfully");
    } catch (emailError) {
      console.error("[ForgotPassword] Failed to send email:", emailError);
      // Still return 200 to not leak information, but log the error
      // The token is saved, so if email setup is fixed, user can retry
    }

    return NextResponse.json({ message: GENERIC_MESSAGE }, { status: 200 });
  } catch (error) {
    console.error("[ForgotPassword] Error:", error);
    return NextResponse.json(
      { message: GENERIC_MESSAGE },
      { status: 200 }
    );
  }
}
