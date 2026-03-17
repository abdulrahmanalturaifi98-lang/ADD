"use client";

import { useState, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { useAppStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n/context";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface WeightEntry {
  id: string;
  weight: number;
  loggedAt: string;
}

interface HealthData {
  gender: string | null;
  age: number | null;
  height: number | null;
  currentWeight: number | null;
  activityLevel: string | null;
  weightGoal: string | null;
  dailyCalGoal: number;
  dailyProtGoal: number;
  dailyCarbGoal: number;
  dailyFatGoal: number;
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const { showToast } = useAppStore();
  const { t, locale, setLocale } = useI18n();

  // Health data
  const [health, setHealth] = useState<HealthData | null>(null);
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [profileWeight, setProfileWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState("moderate");
  const [weightGoal, setWeightGoal] = useState("maintain");
  const [savingHealth, setSavingHealth] = useState(false);

  // Weight log
  const [weight, setWeight] = useState("");
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>([]);
  const [savingWeight, setSavingWeight] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    fetch("/api/profile/health")
      .then((r) => r.json())
      .then((data: HealthData) => {
        setHealth(data);
        if (data.gender) setGender(data.gender);
        if (data.age) setAge(String(data.age));
        if (data.height) setHeight(String(data.height));
        if (data.currentWeight) setProfileWeight(String(data.currentWeight));
        if (data.activityLevel) setActivityLevel(data.activityLevel);
        if (data.weightGoal) setWeightGoal(data.weightGoal);
      })
      .catch(() => {});

    fetch("/api/weight")
      .then((r) => r.json())
      .then((data) => setWeightLogs(data))
      .catch(() => {});
  }, []);

  const handleSaveHealth = async () => {
    setSavingHealth(true);
    try {
      const res = await fetch("/api/profile/health", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gender, age, height, weight: profileWeight, activityLevel, weightGoal }),
      });
      if (res.ok) {
        const data = await res.json();
        setHealth((prev) => prev ? { ...prev, ...data.goals } : prev);
        showToast(t("profileUpdated") + " ✓");
      } else {
        showToast(t("profileError"));
      }
    } catch {
      showToast(t("error"));
    } finally {
      setSavingHealth(false);
    }
  };

  const handleLogWeight = async () => {
    if (!weight) return;
    setSavingWeight(true);
    try {
      const res = await fetch("/api/weight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weight: parseFloat(weight) }),
      });
      if (res.ok) {
        const entry = await res.json();
        setWeightLogs((prev) => [entry, ...prev].slice(0, 10));
        setWeight("");
        showToast(t("weightLogged") + " ✓");
      } else {
        showToast(t("weightError"));
      }
    } catch {
      showToast(t("error"));
    } finally {
      setSavingWeight(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    if (newPassword.length < 8) { setPasswordError(t("passwordMin")); return; }
    if (newPassword !== confirmPassword) { setPasswordError(t("passwordMismatch")); return; }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.ok) {
        showToast(t("passwordChanged") + " ✓");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPasswordError(t("currentPasswordWrong"));
      }
    } catch {
      setPasswordError(t("connectionError"));
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = session?.user?.name
    ? session.user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)
    : "?";

  const activityLabels: Record<string, string> = {
    sedentary: t("sedentary"), light: t("light"), moderate: t("moderate"),
    active: t("active"), veryActive: t("veryActive"),
  };

  const goalLabels: Record<string, string> = {
    lose: t("loseWeight"), maintain: t("maintain"), gain: t("gainWeight"),
  };

  return (
    <div className="space-y-4 px-4 pb-4 pt-6">
      <h1 className="text-xl font-black">{t("myAccount")}</h1>

      {/* User info */}
      <Card className="flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-bl from-accent-green to-accent-blue text-lg font-black text-bg">
          {initials}
        </div>
        <div className="flex-1">
          <p className="font-bold">{session?.user?.name}</p>
          <p className="text-sm text-muted">{session?.user?.email}</p>
        </div>
      </Card>

      {/* Language Switcher */}
      <Card>
        <h3 className="mb-3 font-bold">{t("language")}</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setLocale("ar")}
            className={`rounded-xl p-3 text-center font-bold text-sm border transition ${
              locale === "ar" ? "border-accent-primary bg-accent-primary/10 text-accent-primary" : "border-border bg-surface text-muted"
            }`}
          >
            {t("arabic")}
          </button>
          <button
            onClick={() => setLocale("en")}
            className={`rounded-xl p-3 text-center font-bold text-sm border transition ${
              locale === "en" ? "border-accent-primary bg-accent-primary/10 text-accent-primary" : "border-border bg-surface text-muted"
            }`}
          >
            {t("english")}
          </button>
        </div>
      </Card>

      {/* Health Data */}
      <Card>
        <h3 className="mb-3 font-bold">{t("healthInfo")}</h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted">{t("gender")}</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {(["male", "female"] as const).map((g) => (
                <button key={g} onClick={() => setGender(g)}
                  className={`rounded-lg p-2 text-xs font-bold border text-center ${
                    gender === g ? "border-accent-primary bg-accent-primary/10" : "border-border bg-surface"
                  }`}>
                  {t(g)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-muted">{t("age")}</label>
            <input type="number" inputMode="numeric" value={age}
              onChange={(e) => setAge(e.target.value)} placeholder="25"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent-green" />
          </div>
          <div>
            <label className="text-xs text-muted">{t("height")} ({t("cm")})</label>
            <input type="number" inputMode="numeric" value={height}
              onChange={(e) => setHeight(e.target.value)} placeholder="175"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent-green" />
          </div>
          <div>
            <label className="text-xs text-muted">{t("weight")} ({t("kg")})</label>
            <input type="number" inputMode="decimal" value={profileWeight}
              onChange={(e) => setProfileWeight(e.target.value)} placeholder="75"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent-green" />
          </div>
        </div>

        <div className="mt-3">
          <label className="text-xs text-muted">{t("activityLevel")}</label>
          <select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent-green">
            {Object.entries(activityLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div className="mt-3">
          <label className="text-xs text-muted">{t("goal")}</label>
          <div className="grid grid-cols-3 gap-2 mt-1">
            {Object.entries(goalLabels).map(([key, label]) => (
              <button key={key} onClick={() => setWeightGoal(key)}
                className={`rounded-lg p-2 text-xs font-bold border text-center ${
                  weightGoal === key ? "border-accent-primary bg-accent-primary/10" : "border-border bg-surface"
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {health && (
          <div className="mt-3 rounded-lg bg-surface p-3">
            <div className="text-xs text-muted mb-1">{t("dailyGoals")}</div>
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div><div className="font-black">{health.dailyCalGoal}</div><div className="text-muted">{t("calories")}</div></div>
              <div><div className="font-black">{health.dailyProtGoal}{t("gram")}</div><div className="text-muted">{t("protein")}</div></div>
              <div><div className="font-black">{health.dailyCarbGoal}{t("gram")}</div><div className="text-muted">{t("carbs")}</div></div>
              <div><div className="font-black">{health.dailyFatGoal}{t("gram")}</div><div className="text-muted">{t("fat")}</div></div>
            </div>
          </div>
        )}

        <Button fullWidth className="mt-3" onClick={handleSaveHealth} loading={savingHealth}>
          {t("updateProfile")}
        </Button>
      </Card>

      {/* Weight log */}
      <Card>
        <h3 className="mb-3 font-bold">{t("weightLog")}</h3>
        <p className="text-xs text-muted mb-3">{t("weightTip")}</p>

        <div className="mb-3 flex gap-2">
          <input type="number" inputMode="decimal" value={weight}
            onChange={(e) => setWeight(e.target.value)} placeholder={t("weightPlaceholder")}
            className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent-green" />
          <Button onClick={handleLogWeight} loading={savingWeight}>{t("logWeight")}</Button>
        </div>

        {weightLogs.length > 0 && (
          <div className="space-y-1">
            <p className="mb-2 text-xs text-muted">{t("recentWeights")}</p>
            {weightLogs.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between py-1 text-xs">
                <span className="text-muted">
                  {format(new Date(entry.loggedAt), "d MMM", { locale: ar })}
                </span>
                <span className="font-bold">{entry.weight} {t("kg")}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Change password */}
      <Card>
        <h3 className="mb-3 font-bold">{t("changePassword")}</h3>
        <form onSubmit={handleChangePassword} className="space-y-3">
          <Input type="password" value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder={t("currentPasswordPlaceholder")} dir="ltr" required />
          <Input type="password" value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t("newPasswordPlaceholder")} dir="ltr" required />
          <Input type="password" value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t("confirmPasswordPlaceholder")} dir="ltr" required />
          {passwordError && <p className="text-xs text-accent-red">{passwordError}</p>}
          <Button type="submit" fullWidth variant="secondary" loading={savingPassword}>
            {t("changePassword")}
          </Button>
        </form>
      </Card>

      {/* Logout */}
      <Button fullWidth variant="danger" size="lg"
        onClick={() => signOut({ callbackUrl: "/login" })}>
        {t("logout")}
      </Button>
    </div>
  );
}
