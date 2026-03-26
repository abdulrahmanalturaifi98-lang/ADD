"use client";

import { useState } from "react";
import { formatTimeAgo } from "@/lib/dateUtils";
import { useAppStore } from "@/lib/store";
import clsx from "clsx";

interface MealItem {
  id: string;
  foodName: string;
  foodEmoji: string;
  amount: number;
  unit: string;
  calories: number;
}

interface Meal {
  id: string;
  mealType: string;
  savedAt: string;
  totalCal: number;
  items: MealItem[];
  notes?: string;
}

const mealTypeEmoji: Record<string, string> = {
  فطور: "🌅",
  "وجبة منتصف الصباح": "🍎",
  غداء: "🍽️",
  "وجبة منتصف النهار": "🥗",
  عشاء: "🌙",
  سناك: "🍌",
  "ما بعد التمرين": "💪",
};

interface TodayMealsProps {
  meals: Meal[];
  onDelete: (id: string) => void;
}

export default function TodayMeals({ meals, onDelete }: TodayMealsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast, triggerRefresh } = useAppStore();

  const handleDelete = async (id: string) => {
    if (deletingId) return;

    if (!confirm("هل تريد حذف هذه الوجبة؟")) return;

    setDeletingId(id);

    try {
      const res = await fetch(`/api/meals/${id}`, { method: "DELETE" });

      if (res.ok) {
        onDelete(id);
        showToast("تم حذف الوجبة");
        triggerRefresh();
      }
    } catch {
      showToast("حدث خطأ أثناء الحذف");
    } finally {
      setDeletingId(null);
    }
  };

  if (meals.length === 0) {
    return (
      <div className="text-center py-10 space-y-3">
        <div className="text-5xl">🍽️</div>

        <p className="text-sm font-semibold text-muted">
          لا توجد وجبات اليوم
        </p>

        <p className="text-xs text-muted-soft">
          اضغط على زر + لإضافة أول وجبة
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-muted">وجبات اليوم</h3>

        <span className="text-xs text-muted-soft">
          {meals.length} وجبات
        </span>
      </div>

      {meals.map((meal, idx) => (
        <div
          key={meal.id}
          className="bg-card border border-border rounded-2xl overflow-hidden animate-fade-in-up"
          style={{ animationDelay: `${idx * 80}ms` }}
        >
          <button
            onClick={() =>
              setExpandedId(expandedId === meal.id ? null : meal.id)
            }
            className="w-full flex items-center justify-between p-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">
                {mealTypeEmoji[meal.mealType] || "🍽️"}
              </span>

              <div className="text-right">
                <p className="text-sm font-bold">{meal.mealType}</p>

                <p className="text-xs text-muted">
                  {formatTimeAgo(new Date(meal.savedAt))}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="bg-accent-green/10 text-accent-green text-xs font-bold px-2 py-1 rounded-full">
                {meal.totalCal} سعرة
              </span>

              <span
                className={clsx(
                  "text-muted transition-transform text-xs",
                  expandedId === meal.id && "rotate-180"
                )}
              >
                ▼
              </span>
            </div>
          </button>

          {expandedId === meal.id && (
            <div className="border-t border-border px-3 pb-3">
              {meal.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span>{item.foodEmoji}</span>

                    <span>{item.foodName}</span>

                    <span className="text-xs text-muted">
                      {item.amount}
                      {item.unit === "ml" ? "مل" : "غ"}
                    </span>
                  </div>

                  <span className="text-xs text-muted">
                    {Math.round(item.calories)} سعرة
                  </span>
                </div>
              ))}

              {meal.notes && (
                <p className="text-xs text-muted mt-2 pt-2 border-t border-border">
                  📝 {meal.notes}
                </p>
              )}

              <button
                onClick={() => handleDelete(meal.id)}
                disabled={deletingId === meal.id}
                className="mt-2 text-xs text-accent-red hover:text-accent-red/80 font-semibold"
              >
                {deletingId === meal.id ? "جاري الحذف..." : "حذف الوجبة"}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}