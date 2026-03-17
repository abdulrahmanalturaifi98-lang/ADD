"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <div className="text-center space-y-3">
        <span className="text-4xl">⚠️</span>
        <p className="text-accent-red font-bold">رابط غير صالح</p>
        <Link
          href="/forgot-password"
          className="text-accent-green text-sm font-bold hover:underline"
        >
          طلب رابط جديد
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => router.push("/login"), 3000);
      } else {
        const data = await res.json();
        setError(data.error || "رابط غير صالح أو منتهي الصلاحية");
      }
    } catch {
      setError("حدث خطأ في الاتصال");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-3">
        <span className="text-4xl">✅</span>
        <p className="font-bold text-accent-green">تم تغيير كلمة المرور بنجاح</p>
        <p className="text-sm text-muted">
          سيتم تحويلك لتسجيل الدخول...
        </p>
        <Link
          href="/login"
          className="text-accent-green text-sm font-bold hover:underline inline-block"
        >
          تسجيل الدخول الآن
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="كلمة المرور الجديدة"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="8 أحرف على الأقل"
        dir="ltr"
        required
      />

      <Input
        label="تأكيد كلمة المرور"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="أعد كتابة كلمة المرور"
        dir="ltr"
        required
      />

      {error && (
        <p className="text-accent-red text-sm text-center">{error}</p>
      )}

      <Button type="submit" fullWidth size="lg" loading={loading}>
        تغيير كلمة المرور
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-black text-accent-green">وجبتي 💪</h1>
          <p className="text-muted text-sm">تغيير كلمة المرور</p>
        </div>
        <Suspense fallback={<div className="text-center text-muted">جاري التحميل...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
