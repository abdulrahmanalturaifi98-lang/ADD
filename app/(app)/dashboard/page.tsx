"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useAppStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n/context";
import { getPercentage, getRemainingValue } from "@/lib/calculations";
import { formatTimeAgo } from "@/lib/dateUtils";
import MealBuilder from "@/components/meal/MealBuilder";

interface MealData {
  id: string;
  mealType: string;
  savedAt: string;
  totalCal: number;
  totalProtein: number;
  totalCarb: number;
  totalFat: number;
  totalFiber: number;
  notes: string | null;
  items: {
    id: string;
    foodName: string;
    amount: number;
    unit: string;
    calories: number;
    protein: number;
    carb: number;
    fat: number;
  }[];
}

interface DashboardData {
  meals: MealData[];
  totals: { calories: number; protein: number; carb: number; fat: number; fiber: number };
  goals: { cal: number; protein: number; carb: number; fat: number };
  streak: number;
  user: { name: string };
}

const mealTypeEmojis: Record<string, string> = {
  "فطور": "🌅",
  "وجبة منتصف الصباح": "🍎",
  "غداء": "🍽️",
  "وجبة منتصف النهار": "🥗",
  "عشاء": "🌙",
  "سناك": "🍪",
  "ما بعد التمرين": "🏋️",
  "Breakfast": "🌅",
  "Mid-Morning": "🍎",
  "Lunch": "🍽️",
  "Afternoon": "🥗",
  "Dinner": "🌙",
  "Snack": "🍪",
  "Post-Workout": "🏋️",
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const { activeTab, refreshKey, triggerRefresh, showToast } = useAppStore();
  const { t, locale } = useI18n();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const shownMilestones = useRef<Set<string>>(new Set());
  const prevMealCount = useRef<number | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/today");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  // Micro-feedback milestones
  useEffect(() => {
    if (!data || loading) return;
    const { meals: m, totals: tot, goals: g } = data;
    const prev = prevMealCount.current;
    const isNewMeal = prev !== null && m.length > prev;
    prevMealCount.current = m.length;

    // Only trigger on new meal additions, not on initial load
    if (!isNewMeal) return;

    const ratio = g.cal > 0 ? tot.calories / g.cal : 0;
    const shown = shownMilestones.current;

    if (m.length === 1 && !shown.has("first")) {
      shown.add("first");
      showToast(locale === "ar" ? "بداية ممتازة 👌" : "Great start 👌");
    } else if (ratio >= 0.45 && ratio <= 0.6 && !shown.has("half")) {
      shown.add("half");
      showToast(locale === "ar" ? "منتصف الطريق، كمل 👏" : "Halfway there, keep going 👏");
    } else if (ratio >= 0.9 && ratio <= 1.1 && !shown.has("onTrack")) {
      shown.add("onTrack");
      showToast(locale === "ar" ? "ملتزم اليوم 🔥 استمر" : "On track today 🔥 Keep it up");
    }
  }, [data, loading, showToast, locale]);

  const handleDeleteMeal = async (mealId: string) => {
    setDeletingId(mealId);
    try {
      const res = await fetch(`/api/meals/${mealId}`, { method: "DELETE" });
      if (res.ok) {
        triggerRefresh();
        showToast(t("deleteMeal") + " ✓");
      }
    } catch {
      showToast(t("error"));
    } finally {
      setDeletingId(null);
    }
  };

  if (activeTab === "meal") {
    return (
      <div className="px-4 pb-4 pt-6">
        <MealBuilder
          onMealSaved={() => {
            triggerRefresh();
            useAppStore.getState().setActiveTab("today");
          }}
        />
      </div>
    );
  }

  // Dashboard / Today view
  const goals = data?.goals ?? { cal: 2000, protein: 150, carb: 250, fat: 65 };
  const totals = data?.totals ?? { calories: 0, protein: 0, carb: 0, fat: 0, fiber: 0 };
  const meals = data?.meals ?? [];
  const calPercent = getPercentage(totals.calories, goals.cal);
  const userName = data?.user?.name || session?.user?.name || "";

  return (
    <div className="px-4 pb-4 pt-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-black">
          {t("greeting")}، {userName.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-muted mt-1">{t("todaySummary")}</p>
      </div>

      {/* Calorie Ring Card */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-5">
          {/* Ring */}
          <div className="relative flex-shrink-0">
            <svg width="100" height="100" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--surface)" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke={calPercent > 100 ? "var(--accent-danger)" : "var(--accent-primary)"}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${Math.min(calPercent, 100) * 2.64} 264`}
                transform="rotate(-90 50 50)"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-black">{totals.calories}</span>
              <span className="text-[10px] text-muted">{t("kcal")}</span>
            </div>
          </div>

          {/* Goals summary */}
          <div className="flex-1 space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted">{t("goal_label")}</span>
              <span className="font-bold">{goals.cal} {t("kcal")}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted">{t("consumed")}</span>
              <span className="font-bold">{totals.calories} {t("kcal")}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted">{calPercent > 100 ? t("exceeded") : t("remaining")}</span>
              <span className={`font-bold ${calPercent > 100 ? "text-accent-red" : "text-accent-green"}`}>
                {calPercent > 100
                  ? `+${totals.calories - goals.cal}`
                  : getRemainingValue(totals.calories, goals.cal)
                } {t("kcal")}
              </span>
            </div>
            {data?.streak ? (
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs">🔥</span>
                <span className="text-xs font-bold text-accent-orange">
                  {data.streak} {t("streakDays")}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Macro Bars */}
      <div className="grid grid-cols-3 gap-3">
        <MacroCard
          label={t("protein")}
          current={totals.protein}
          goal={goals.protein}
          color="var(--accent-protein)"
          locale={locale}
          t={t}
        />
        <MacroCard
          label={t("carbs")}
          current={totals.carb}
          goal={goals.carb}
          color="var(--accent-carb)"
          locale={locale}
          t={t}
        />
        <MacroCard
          label={t("fat")}
          current={totals.fat}
          goal={goals.fat}
          color="var(--accent-fat)"
          locale={locale}
          t={t}
        />
      </div>

      {/* Daily Status */}
      {!loading && <DailyStatusCard totals={totals} goals={goals} hasMeals={meals.length > 0} t={t} />}

      {/* Today's Meals */}
      <div>
        <h2 className="text-base font-bold mb-3">{t("todayMeals")}</h2>

        {loading ? (
          <div className="text-center py-8 text-sm text-muted">{t("loading")}</div>
        ) : meals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <p className="text-3xl mb-2">🍽️</p>
            <p className="text-sm text-muted">{t("noMealsToday")}</p>
            <button
              onClick={() => useAppStore.getState().setActiveTab("meal")}
              className="mt-3 rounded-xl bg-accent-primary px-4 py-2 text-sm font-bold text-white"
            >
              {t("addFirstMeal")}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                deleting={deletingId === meal.id}
                onDelete={() => handleDeleteMeal(meal.id)}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MacroCard({
  label, current, goal, color, locale, t,
}: {
  label: string; current: number; goal: number; color: string;
  locale: string; t: (key: any) => string;
}) {
  const percent = Math.min(getPercentage(current, goal), 100);
  const remaining = getRemainingValue(current, goal);

  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <div className="text-xs font-semibold text-muted mb-2">{label}</div>
      <div className="text-base font-black">{Math.round(current * 10) / 10}{t("gram")}</div>
      <div className="mt-2 h-1.5 rounded-full bg-surface overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
      <div className="mt-1 text-[10px] text-muted">
        {remaining > 0 ? `${Math.round(remaining)}${t("gram")} ${t("remaining")}` : "✓"}
      </div>
    </div>
  );
}

function getDailyStatus(
  totals: { calories: number },
  goals: { cal: number }
): "onTrack" | "close" | "offPlan" {
  const ratio = totals.calories / goals.cal;

  if (ratio >= 0.9 && ratio <= 1.1) return "onTrack";
  if (ratio >= 0.75 && ratio <= 1.25) return "close";
  return "offPlan";
}

function DailyStatusCard({
  totals, goals, hasMeals, t,
}: {
  totals: { calories: number; protein: number; carb: number; fat: number; fiber: number };
  goals: { cal: number; protein: number; carb: number; fat: number };
  hasMeals: boolean;
  t: (key: any) => string;
}) {
  if (!hasMeals) {
    return (
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-muted">{t("dailyStatus")}</div>
        </div>
        <div className="text-sm text-muted mt-2">{t("statusNoMeals")}</div>
      </div>
    );
  }

  const status = getDailyStatus(totals, goals);

  const config = {
    onTrack: {
      label: t("statusOnTrack"),
      msg: t("statusOnTrackMsg"),
      border: "border-accent-green/30",
      bg: "bg-accent-green/5",
      text: "text-accent-green",
    },
    close: {
      label: t("statusClose"),
      msg: t("statusCloseMsg"),
      border: "border-accent-orange/30",
      bg: "bg-accent-orange/5",
      text: "text-accent-orange",
    },
    offPlan: {
      label: t("statusOffPlan"),
      msg: t("statusOffPlanMsg"),
      border: "border-accent-red/30",
      bg: "bg-accent-red/5",
      text: "text-accent-red",
    },
  }[status];

  return (
    <div className={`rounded-2xl border ${config.border} ${config.bg} p-4`}>
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-muted">{t("dailyStatus")}</div>
        <div className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${config.text} ${config.bg} border ${config.border}`}>
          {config.label}
        </div>
      </div>
      <div className={`text-sm font-bold mt-2 ${config.text}`}>{config.msg}</div>
    </div>
  );
}

function MealCard({
  meal, deleting, onDelete, t,
}: {
  meal: MealData; deleting: boolean;
  onDelete: () => void; t: (key: any) => string;
}) {
  const [expanded, setExpanded] = useState(false);
  const emoji = mealTypeEmojis[meal.mealType] || "🍽️";

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <button
        className="w-full flex items-center gap-3 p-4 text-start"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-2xl">{emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold">{meal.mealType}</div>
          <div className="text-xs text-muted">
            {formatTimeAgo(new Date(meal.savedAt))}
          </div>
        </div>
        <div className="text-sm font-black text-accent-green">{meal.totalCal} {t("kcal")}</div>
        <svg
          viewBox="0 0 24 24"
          className={`h-4 w-4 text-muted transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-border px-4 pb-4">
          <div className="space-y-2 mt-3">
            {meal.items.map((item) => (
              <div key={item.id} className="flex justify-between text-xs">
                <span>{item.foodName} ({item.amount}{item.unit})</span>
                <span className="font-bold">{Math.round(item.calories)} {t("kcal")}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-3 pt-3 border-t border-border text-[10px] text-muted">
            <span>{t("protein")}: {Math.round(meal.totalProtein * 10) / 10}{t("gram")}</span>
            <span>{t("carbs")}: {Math.round(meal.totalCarb * 10) / 10}{t("gram")}</span>
            <span>{t("fat")}: {Math.round(meal.totalFat * 10) / 10}{t("gram")}</span>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            disabled={deleting}
            className="mt-3 w-full rounded-xl bg-red-50 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
          >
            {deleting ? "..." : t("deleteMeal")}
          </button>
        </div>
      )}
    </div>
  );
}