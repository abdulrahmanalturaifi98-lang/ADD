"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import {
  FoodCategory,
  FoodItem,
  categories,
  searchFoods,
} from "@/lib/foodDatabase";
import { calculateNutrition } from "@/lib/calculations";
import { useI18n } from "@/lib/i18n/context";
import { useAppStore } from "@/lib/store";
import Modal from "@/components/ui/Modal";

interface SelectedMealItem {
  id: string;
  food: FoodItem;
  amount: number;
}

interface MealBuilderProps {
  onMealSaved?: () => void;
}

const mealTypes = [
  { id: "فطور", emoji: "🌅", keyAr: "فطور", keyEn: "Breakfast" },
  { id: "وجبة منتصف الصباح", emoji: "🍎", keyAr: "وجبة صباحية", keyEn: "Mid-Morning" },
  { id: "غداء", emoji: "🍽️", keyAr: "غداء", keyEn: "Lunch" },
  { id: "وجبة منتصف النهار", emoji: "🥗", keyAr: "وجبة مسائية", keyEn: "Afternoon" },
  { id: "عشاء", emoji: "🌙", keyAr: "عشاء", keyEn: "Dinner" },
  { id: "سناك", emoji: "🍪", keyAr: "سناك", keyEn: "Snack" },
  { id: "ما بعد التمرين", emoji: "🏋️", keyAr: "بعد التمرين", keyEn: "Post-Workout" },
];

export default function MealBuilder({ onMealSaved }: MealBuilderProps) {
  const { t, locale } = useI18n();
  const { showToast } = useAppStore();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FoodCategory>("all");
  const [selectedItems, setSelectedItems] = useState<SelectedMealItem[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState(mealTypes[0].id);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const mealSummaryRef = useRef<HTMLDivElement>(null);

  const searchResults = useMemo(() => {
    return searchFoods(query, activeCategory);
  }, [query, activeCategory]);

  const mealTotals = useMemo(() => {
    return selectedItems.reduce(
      (acc, item) => {
        const n = calculateNutrition(item.food, item.amount);
        return {
          cal: acc.cal + n.calories,
          protein: acc.protein + n.protein,
          carb: acc.carb + n.carb,
          fat: acc.fat + n.fat,
          fiber: acc.fiber + n.fiber,
        };
      },
      { cal: 0, protein: 0, carb: 0, fat: 0, fiber: 0 }
    );
  }, [selectedItems]);

  function handleAddFood(food: FoodItem) {
    setSelectedItems((prev) => {
      const existing = prev.find((item) => item.food.id === food.id);
      if (existing) {
        return prev.map((item) =>
          item.food.id === food.id
            ? { ...item, amount: item.amount + (food.quickAmounts?.[0] ?? 100) }
            : item
        );
      }
      return [
        ...prev,
        { id: `${food.id}-${Date.now()}`, food, amount: food.quickAmounts?.[0] ?? 100 },
      ];
    });

    // Scroll to meal summary on mobile after adding
    setTimeout(() => {
      mealSummaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }

  function handleRemoveFood(itemId: string) {
    setSelectedItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  function handleAmountChange(itemId: string, value: string) {
    const parsed = Number(value);
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, amount: Number.isFinite(parsed) && parsed > 0 ? parsed : 0 }
          : item
      )
    );
  }

  function handleQuickAmount(itemId: string, amount: number) {
    setSelectedItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, amount } : item))
    );
  }

  async function handleSaveMeal() {
    if (!selectedItems.length) return;
    setSaving(true);

    try {
      const items = selectedItems.map((item) => {
        const n = calculateNutrition(item.food, item.amount);
        return {
          foodName: item.food.displayName,
          foodEmoji: "",
          category: item.food.cat,
          amount: item.amount,
          unit: item.food.unit,
          calories: n.calories,
          protein: n.protein,
          carb: n.carb,
          fat: n.fat,
          fiber: n.fiber,
        };
      });

      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mealType: selectedMealType, items, notes: notes || null }),
      });

      if (res.ok) {
        showToast(t("mealSaved") + " ✓");
        setSelectedItems([]);
        setShowSaveModal(false);
        setNotes("");
        onMealSaved?.();
      } else {
        showToast(t("mealSaveError"));
      }
    } catch {
      showToast(t("error"));
    } finally {
      setSaving(false);
    }
  }

  const getCatName = (cat: typeof categories[number]) => {
    return locale === "en" ? cat.nameEn : cat.nameAr;
  };

  return (
    <div className="space-y-4">
      {/* Floating meal summary bar - visible when items exist */}
      {selectedItems.length > 0 && (
        <div
          ref={mealSummaryRef}
          className="sticky top-0 z-30 -mx-4 px-4 py-3 bg-accent-primary/5 border-b border-accent-primary/20 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">
                {t("currentMeal")} ({selectedItems.length} {t("items")})
              </div>
              <div className="text-xs text-muted mt-0.5">
                {Math.round(mealTotals.cal)} {t("kcal")} · {Math.round(mealTotals.protein)}{t("gram")} {t("protein")}
              </div>
            </div>
            <button
              onClick={() => setShowSaveModal(true)}
              className="rounded-xl bg-accent-primary px-4 py-2.5 text-sm font-bold text-white"
            >
              {t("saveMeal")}
            </button>
          </div>
        </div>
      )}

      {/* Search & Categories */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h2 className="text-lg font-bold mb-1">{t("mealBuilder")}</h2>
        <p className="text-xs text-muted mb-3">{t("mealBuilderDesc")}</p>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent-primary"
        />

        <div className="flex flex-wrap gap-2 mt-3">
          {categories.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id as FoodCategory)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-accent-primary text-white"
                    : "bg-surface text-muted hover:bg-border"
                }`}
              >
                {getCatName(category)}
              </button>
            );
          })}
        </div>

        {/* Search Results */}
        <div className="mt-4">
          {searchResults.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
              {t("noResults")}
            </div>
          ) : (
            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {searchResults.slice(0, 20).map((food) => (
                <div
                  key={food.id}
                  className="rounded-xl border border-border bg-surface p-3 flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold flex items-center gap-1.5">
                      {food.displayName}
                      {food.isVerified && (
                        <span className="inline-block w-4 h-4 rounded-full bg-accent-primary/20 text-accent-primary text-[10px] leading-4 text-center">✓</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[11px] text-muted">
                      <span>{food.cal} {t("kcal")}/100{food.unit}</span>
                      <span>{t("proteinShort")} {food.protein}{t("gram")}</span>
                      <span>{t("carbShort")} {food.carb}{t("gram")}</span>
                      <span>{t("fatShort")} {food.fat}{t("gram")}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddFood(food)}
                    className="shrink-0 rounded-lg bg-accent-primary px-3 py-2 text-xs font-bold text-white"
                  >
                    {t("add")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Current Meal Items */}
      {selectedItems.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-base font-bold mb-3">{t("currentMeal")}</h3>

          <div className="space-y-3">
            {selectedItems.map((item) => {
              const n = calculateNutrition(item.food, item.amount);
              return (
                <div key={item.id} className="rounded-xl border border-border bg-surface p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold">{item.food.displayName}</div>
                      <div className="text-[11px] text-muted mt-0.5">
                        {Math.round(n.calories)} {t("kcal")} · {n.protein}{t("gram")} {t("proteinShort")}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveFood(item.id)}
                      className="text-xs text-red-500 font-bold px-2 py-1"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Quick amounts */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(item.food.quickAmounts ?? []).map((qa) => (
                      <button
                        key={qa}
                        onClick={() => handleQuickAmount(item.id, qa)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          item.amount === qa
                            ? "bg-accent-primary text-white"
                            : "bg-card text-muted border border-border"
                        }`}
                      >
                        {qa}{item.food.unit}
                      </button>
                    ))}
                  </div>

                  {/* Manual input */}
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      min={0}
                      step="1"
                      inputMode="numeric"
                      value={item.amount}
                      onChange={(e) => handleAmountChange(item.id, e.target.value)}
                      className="w-20 rounded-lg border border-border bg-card px-2 py-1.5 text-sm text-center outline-none focus:border-accent-primary"
                    />
                    <span className="text-xs text-muted">{item.food.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Meal Total */}
          <div className="mt-4 rounded-xl bg-accent-primary/5 border border-accent-primary/20 p-3">
            <div className="text-xs font-bold text-accent-primary mb-2">{t("mealTotal")}</div>
            <div className="grid grid-cols-5 gap-2 text-center">
              <div>
                <div className="text-xs text-muted">{t("calories")}</div>
                <div className="text-sm font-black">{Math.round(mealTotals.cal)}</div>
              </div>
              <div>
                <div className="text-xs text-muted">{t("protein")}</div>
                <div className="text-sm font-black">{Math.round(mealTotals.protein * 10) / 10}{t("gram")}</div>
              </div>
              <div>
                <div className="text-xs text-muted">{t("carbs")}</div>
                <div className="text-sm font-black">{Math.round(mealTotals.carb * 10) / 10}{t("gram")}</div>
              </div>
              <div>
                <div className="text-xs text-muted">{t("fat")}</div>
                <div className="text-sm font-black">{Math.round(mealTotals.fat * 10) / 10}{t("gram")}</div>
              </div>
              <div>
                <div className="text-xs text-muted">{t("fiber")}</div>
                <div className="text-sm font-black">{Math.round(mealTotals.fiber * 10) / 10}{t("gram")}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title={t("saveMealTitle")}
      >
        <div className="space-y-4">
          {/* Meal type selector */}
          <div>
            <label className="text-xs font-semibold text-muted mb-2 block">{t("mealType")}</label>
            <div className="grid grid-cols-4 gap-2">
              {mealTypes.map((mt) => (
                <button
                  key={mt.id}
                  onClick={() => setSelectedMealType(mt.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl p-2.5 text-xs font-medium transition border ${
                    selectedMealType === mt.id
                      ? "border-accent-primary bg-accent-primary/10 text-accent-primary"
                      : "border-border bg-card text-muted"
                  }`}
                >
                  <span className="text-lg">{mt.emoji}</span>
                  <span className="text-[10px] leading-tight text-center">
                    {locale === "en" ? mt.keyEn : mt.keyAr}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl bg-surface p-3 text-center">
            <div className="text-2xl font-black">{Math.round(mealTotals.cal)}</div>
            <div className="text-xs text-muted">{t("calories")}</div>
            <div className="flex justify-center gap-4 mt-2 text-xs text-muted">
              <span>{t("protein")}: {Math.round(mealTotals.protein)}{t("gram")}</span>
              <span>{t("carbs")}: {Math.round(mealTotals.carb)}{t("gram")}</span>
              <span>{t("fat")}: {Math.round(mealTotals.fat)}{t("gram")}</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("notesPlaceholder")}
              rows={2}
              className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none focus:border-accent-primary resize-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {[t("afterWorkout"), t("quickMeal"), t("cheatMeal")].map((note) => (
                <button
                  key={note}
                  onClick={() => setNotes(note)}
                  className="rounded-full bg-surface px-2.5 py-1 text-[11px] text-muted border border-border"
                >
                  {note}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSaveMeal}
            disabled={saving}
            className="w-full rounded-xl bg-accent-primary py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {saving ? t("saving") : t("save")}
          </button>
        </div>
      </Modal>
    </div>
  );
}