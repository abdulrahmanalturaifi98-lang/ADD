"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import Modal from "@/components/ui/Modal";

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
  totalCal: number;
  items: MealItem[];
}

interface DayDetailProps {
  date: string | null;
  onClose: () => void;
}

export default function DayDetail({ date, onClose }: DayDetailProps) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!date) return;
    setLoading(true);
    fetch(`/api/meals?date=${date}`)
      .then((r) => r.json())
      .then((data) => setMeals(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [date]);

  const totalCal = meals.reduce((s, m) => s + m.totalCal, 0);
  const dateLabel = date
    ? format(new Date(date), "EEEE، d MMMM", { locale: ar })
    : "";

  return (
    <Modal isOpen={!!date} onClose={onClose} title={dateLabel}>
      {loading ? (
        <div className="text-center py-8 text-muted">جاري التحميل...</div>
      ) : meals.length === 0 ? (
        <div className="text-center py-8">
          <span className="text-3xl">😴</span>
          <p className="text-muted mt-2 text-sm">لا توجد وجبات في هذا اليوم</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-center bg-card rounded-xl p-3 border border-border">
            <span className="text-xl font-black text-accent-green">
              {totalCal}
            </span>
            <span className="text-sm text-muted mr-1">سعرة إجمالية</span>
          </div>

          {meals.map((meal) => (
            <div
              key={meal.id}
              className="bg-card border border-border rounded-xl p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold">{meal.mealType}</span>
                <span className="text-xs text-accent-green font-bold">
                  {meal.totalCal} سعرة
                </span>
              </div>
              {meal.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-1 text-xs"
                >
                  <span>
                    {item.foodEmoji} {item.foodName} ({item.amount}
                    {item.unit === "ml" ? "مل" : "غ"})
                  </span>
                  <span className="text-muted">
                    {Math.round(item.calories)} سعرة
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
