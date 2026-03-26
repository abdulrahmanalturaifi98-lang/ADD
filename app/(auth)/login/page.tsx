"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useI18n } from "@/lib/i18n/context";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      console.log("[Login] signIn result:", JSON.stringify(result));

      if (result?.ok) {
        // Success — ignore error field (NextAuth v5 beta may set
        // "MissingCSRF" even on successful auth)
        router.push(callbackUrl);
        router.refresh();
      } else if (result?.error) {
        setError(t("invalidCredentials"));
      } else {
        setError(t("connectionError"));
      }
    } catch (err) {
      console.error("[Login] Error:", err);
      setError(t("connectionError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center shadow-glow">
            <span className="text-2xl">🥗</span>
          </div>
          <div>
            <h1 className="text-3xl font-black text-accent-primary">
              {t("appName")}
            </h1>
            <p className="text-muted text-sm mt-1">{t("athleteTracking")}</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-soft">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              label={t("email")}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              dir="ltr"
              required
            />
            <Input
              label={t("password")}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              required
            />

            {error && (
              <p className="text-accent-red text-sm text-center">{error}</p>
            )}

            <Button type="submit" fullWidth size="lg" loading={loading}>
              {t("login")}
            </Button>
          </form>
        </div>

        <div className="text-center space-y-2 text-sm">
          <Link
            href="/forgot-password"
            className="text-accent-secondary hover:underline block"
          >
            {t("forgotPassword")}
          </Link>
          <p className="text-muted">
            {t("noAccount")}{" "}
            <Link
              href="/register"
              className="text-accent-primary font-bold hover:underline"
            >
              {t("registerNow")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-bg">
          <div className="text-muted">...</div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
