"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useI18n } from "@/lib/i18n/context";

const activityLevels = [
  { id: "sedentary", keyAr: "sedentary", descKeyAr: "sedentaryDesc" },
  { id: "light", keyAr: "light", descKeyAr: "lightDesc" },
  { id: "moderate", keyAr: "moderate", descKeyAr: "moderateDesc" },
  { id: "active", keyAr: "active", descKeyAr: "activeDesc" },
  { id: "veryActive", keyAr: "veryActive", descKeyAr: "veryActiveDesc" },
] as const;

const weightGoals = [
  { id: "lose", keyAr: "loseWeight", descKeyAr: "loseWeightDesc", emoji: "📉" },
  { id: "maintain", keyAr: "maintain", descKeyAr: "maintainDesc", emoji: "⚖️" },
  { id: "gain", keyAr: "gainWeight", descKeyAr: "gainWeightDesc", emoji: "💪" },
] as const;

type Step = "account" | "health";

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState<Step>("account");

  // Account
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Health
  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [weightGoal, setWeightGoal] = useState("maintain");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAccountNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return;
    if (password.length < 8) { setError(t("passwordMin")); return; }
    if (password !== confirmPassword) { setError(t("passwordMismatch")); return; }
    setStep("health");
  };

  const handleRegister = async (skipHealth = false) => {
    setError("");
    setLoading(true);

    try {
      const body: Record<string, string> = {
        name,
        email: email.toLowerCase().trim(),
        password,
      };
      if (!skipHealth && age && height && weight) {
        body.gender = gender;
        body.age = age;
        body.height = height;
        body.weight = weight;
        body.activityLevel = activityLevel;
        body.weightGoal = weightGoal;
      }

      console.log("[Register] Submitting registration...");
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 409) {
        setError(t("emailExists"));
        setLoading(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        console.error("[Register] API error:", data);
        setError(data.error || t("registerError"));
        setLoading(false);
        return;
      }

      const regData = await res.json();
      console.log("[Register] User created:", regData.id);

      // Auto sign-in after registration
      console.log("[Register] Auto signing in...");
      const result = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      });

      console.log("[Register] signIn result:", JSON.stringify(result));

      if (result?.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        // Registration succeeded but auto-login failed — redirect to login
        console.error("[Register] Auto-login failed, redirecting to login");
        router.push("/login");
      }
    } catch (err) {
      console.error("[Register] Error:", err);
      setError(t("connectionError"));
    } finally {
      setLoading(false);
    }
  };

  if (step === "health") {
    return (
      <div className="min-h-screen bg-bg p-4">
        <div className="mx-auto max-w-sm pt-8 space-y-5">
          <div className="text-center">
            <h1 className="text-xl font-black text-accent-primary">{t("onboardingTitle")}</h1>
            <p className="text-sm text-muted mt-1">{t("onboardingSubtitle")}</p>
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs font-semibold text-muted block mb-2">{t("gender")}</label>
            <div className="grid grid-cols-2 gap-3">
              {(["male", "female"] as const).map((g) => (
                <button key={g} onClick={() => setGender(g)}
                  className={`rounded-xl p-3 text-center font-bold text-sm border transition ${
                    gender === g ? "border-accent-primary bg-accent-primary/10 text-accent-primary" : "border-border bg-card text-muted"
                  }`}>
                  {g === "male" ? "🧑" : "👩"} {t(g)}
                </button>
              ))}
            </div>
          </div>

          {/* Age / Height / Weight */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-muted mb-1 block">{t("age")}</label>
              <input type="number" inputMode="numeric" value={age}
                onChange={(e) => setAge(e.target.value)} placeholder="25"
                className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-center outline-none focus:border-accent-primary" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted mb-1 block">{t("height")} ({t("cm")})</label>
              <input type="number" inputMode="numeric" value={height}
                onChange={(e) => setHeight(e.target.value)} placeholder="175"
                className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-center outline-none focus:border-accent-primary" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-muted mb-1 block">{t("weight")} ({t("kg")})</label>
              <input type="number" inputMode="decimal" value={weight}
                onChange={(e) => setWeight(e.target.value)} placeholder="75"
                className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-center outline-none focus:border-accent-primary" />
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="text-xs font-semibold text-muted block mb-2">{t("activityLevel")}</label>
            <div className="space-y-1.5">
              {activityLevels.map((al) => (
                <button key={al.id} onClick={() => setActivityLevel(al.id)}
                  className={`w-full rounded-xl p-3 text-start border transition ${
                    activityLevel === al.id ? "border-accent-primary bg-accent-primary/10" : "border-border bg-card"
                  }`}>
                  <div className="text-sm font-bold">{t(al.keyAr)}</div>
                  <div className="text-[11px] text-muted mt-0.5">{t(al.descKeyAr)}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Goal */}
          <div>
            <label className="text-xs font-semibold text-muted block mb-2">{t("goal")}</label>
            <div className="grid grid-cols-3 gap-2">
              {weightGoals.map((g) => (
                <button key={g.id} onClick={() => setWeightGoal(g.id)}
                  className={`rounded-xl p-3 text-center border transition ${
                    weightGoal === g.id ? "border-accent-primary bg-accent-primary/10" : "border-border bg-card"
                  }`}>
                  <div className="text-xl">{g.emoji}</div>
                  <div className="text-[11px] font-bold mt-1">{t(g.keyAr)}</div>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-accent-red text-sm text-center">{error}</p>}

          <div className="space-y-2 pt-2">
            <Button fullWidth size="lg" loading={loading}
              onClick={() => handleRegister(false)}
              disabled={!age || !height || !weight}>
              {t("calculateGoals")}
            </Button>
            <button onClick={() => handleRegister(true)}
              className="w-full text-center text-sm text-muted hover:text-text-primary py-2" disabled={loading}>
              {t("skip")}
            </button>
            <button onClick={() => setStep("account")}
              className="w-full text-center text-sm text-accent-primary font-bold py-1">
              {t("previous")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-bg">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center shadow-glow">
            <span className="text-2xl">🥗</span>
          </div>
          <div>
            <h1 className="text-3xl font-black text-accent-primary">{t("appName")}</h1>
            <p className="text-muted text-sm mt-1">{t("startJourney")}</p>
          </div>
        </div>

        <form onSubmit={handleAccountNext} className="space-y-3">
          <Input label={t("name")} type="text" value={name}
            onChange={(e) => setName(e.target.value)} placeholder={t("name")} required />
          <Input label={t("email")} type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" dir="ltr" required />
          <Input label={t("password")} type="password" value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder={t("passwordMin")} dir="ltr" required />
          <Input label={t("confirmPassword")} type="password" value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t("confirmPassword")} dir="ltr" required />

          {error && <p className="text-accent-red text-sm text-center">{error}</p>}

          <Button type="submit" fullWidth size="lg">{t("next")}</Button>
        </form>

        <p className="text-center text-sm text-muted">
          {t("hasAccount")}{" "}
          <Link href="/login" className="text-accent-primary font-bold hover:underline">{t("loginNow")}</Link>
        </p>
      </div>
    </div>
  );
}
