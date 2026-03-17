"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setSent(true);
      } else {
        setError("حدث خطأ، حاول مرة أخرى");
      }
    } catch {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black text-accent-green">وجبتي 💪</h1>
          <p className="text-muted text-sm">استعادة كلمة المرور</p>
        </div>

        {sent ? (
          <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-3">
            <span className="text-4xl">📧</span>
            <p className="font-bold">تم إرسال رابط التغيير</p>
            <p className="text-sm text-muted">
              إذا كان البريد الإلكتروني مسجلاً، ستصلك رسالة تحتوي على رابط
              لتغيير كلمة المرور.
            </p>
            <Link
              href="/login"
              className="text-accent-green text-sm font-bold hover:underline inline-block mt-2"
            >
              العودة لتسجيل الدخول
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-muted text-center">
              أدخل بريدك الإلكتروني وسنرسل لك رابطاً لتغيير كلمة المرور
            </p>

            <Input
              label="البريد الإلكتروني"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              dir="ltr"
              required
            />

            {error && (
              <p className="text-accent-red text-sm text-center">{error}</p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              إرسال رابط التغيير
            </Button>

            <Link
              href="/login"
              className="block text-center text-sm text-muted hover:text-text-primary"
            >
              العودة لتسجيل الدخول
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
