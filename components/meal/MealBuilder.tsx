"use client";

import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  FoodCategory,
  FoodItem,
  categories,
  foods,
  searchFoods,
} from "@/lib/foodDatabase";
import { calculateNutrition } from "@/lib/calculations";
import { useI18n } from "@/lib/i18n/context";
import { useAppStore } from "@/lib/store";
import Modal from "@/components/ui/Modal";
import { Utensils, Weight } from "lucide-react";

type InputMode = "serving" | "grams";

interface SelectedMealItem {
  id: string;
  food: FoodItem;
  amount: number; // always in grams
  inputMode: InputMode;
  servingCount: number;
}

interface SavedMealItem {
  foodId: string;
  amount: number;
  inputMode: InputMode;
  servingCount: number;
}

interface SavedMeal {
  id: string;
  name: string;
  items: SavedMealItem[];
  createdAt: string;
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

const SERVING_QUICK_COUNTS = [0.5, 1, 1.5, 2, 3];

const foodMap = new Map(foods.map((f) => [f.id, f]));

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

  // Quick Meals state
  const [savedMeals, setSavedMeals] = useState<SavedMeal[]>([]);
  const [loadingSavedMeals, setLoadingSavedMeals] = useState(true);
  const [showQuickMealSave, setShowQuickMealSave] = useState(false);
  const [quickMealName, setQuickMealName] = useState("");
  const [savingQuickMeal, setSavingQuickMeal] = useState(false);

  const fetchSavedMeals = useCallback(async () => {
    try {
      const res = await fetch("/api/saved-meals");
      if (res.ok) {
        const data = await res.json();
        setSavedMeals(data);
      }
    } catch {
      // silently fail
    } finally {
      setLoadingSavedMeals(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedMeals();
  }, [fetchSavedMeals]);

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
        // If already in serving mode, increment serving count
        if (existing.inputMode === "serving") {
          const newCount = existing.servingCount + 1;
          return prev.map((item) =>
            item.food.id === food.id
              ? {
                  ...item,
                  servingCount: newCount,
                  amount: Math.round(newCount * food.defaultServing.grams),
                }
              : item
          );
        }
        // In grams mode, add one serving worth of grams
        return prev.map((item) =>
          item.food.id === food.id
            ? { ...item, amount: item.amount + food.defaultServing.grams }
            : item
        );
      }
      // New item: default to serving mode with 1 serving
      const defaultGrams = food.defaultServing.grams;
      return [
        ...prev,
        {
          id: `${food.id}-${Date.now()}`,
          food,
          amount: defaultGrams,
          inputMode: "serving" as InputMode,
          servingCount: 1,
        },
      ];
    });

    setTimeout(() => {
      mealSummaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 100);
  }

  function handleRemoveFood(itemId: string) {
    setSelectedItems((prev) => prev.filter((item) => item.id !== itemId));
  }

  function handleToggleMode(itemId: string) {
    setSelectedItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        if (item.inputMode === "serving") {
          // Switch to grams — keep current amount
          return { ...item, inputMode: "grams" as InputMode };
        }
        // Switch to serving — compute nearest serving count
        const perServing = item.food.defaultServing.grams;
        const newCount = Math.max(0.5, Math.round((item.amount / perServing) * 2) / 2);
        return {
          ...item,
          inputMode: "serving" as InputMode,
          servingCount: newCount,
          amount: Math.round(newCount * perServing),
        };
      })
    );
  }

  function handleServingCountChange(itemId: string, count: number) {
    setSelectedItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const grams = Math.round(count * item.food.defaultServing.grams);
        return { ...item, servingCount: count, amount: grams };
      })
    );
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
        setShowSaveModal(false);
        setNotes("");
        // Show "Save as Quick Meal" prompt
        setShowQuickMealSave(true);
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

  async function handleSaveQuickMeal() {
    if (!quickMealName.trim() || !selectedItems.length) return;
    setSavingQuickMeal(true);

    try {
      const items: SavedMealItem[] = selectedItems.map((item) => ({
        foodId: item.food.id,
        amount: item.amount,
        inputMode: item.inputMode,
        servingCount: item.servingCount,
      }));

      const res = await fetch("/api/saved-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: quickMealName.trim(), items }),
      });

      if (res.ok) {
        showToast(t("quickMealSaved") + " ✓");
        setShowQuickMealSave(false);
        setQuickMealName("");
        setSelectedItems([]);
        fetchSavedMeals();
      } else {
        showToast(t("quickMealError"));
      }
    } catch {
      showToast(t("error"));
    } finally {
      setSavingQuickMeal(false);
    }
  }

  function handleSkipQuickMealSave() {
    setShowQuickMealSave(false);
    setQuickMealName("");
    setSelectedItems([]);
  }

  function handleUseQuickMeal(savedMeal: SavedMeal) {
    const items: SelectedMealItem[] = [];
    const savedItems = savedMeal.items as SavedMealItem[];

    for (const si of savedItems) {
      const food = foodMap.get(si.foodId);
      if (!food) continue;
      items.push({
        id: `${food.id}-${Date.now()}-${Math.random()}`,
        food,
        amount: si.amount,
        inputMode: si.inputMode || "serving",
        servingCount: si.servingCount || 1,
      });
    }

    if (items.length > 0) {
      setSelectedItems(items);
      setTimeout(() => {
        mealSummaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 100);
    }
  }

  async function handleDeleteQuickMeal(id: string) {
    try {
      const res = await fetch(`/api/saved-meals/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSavedMeals((prev) => prev.filter((m) => m.id !== id));
        showToast(t("quickMealDeleted"));
      }
    } catch {
      showToast(t("error"));
    }
  }

  function getQuickMealTotals(savedMeal: SavedMeal) {
    const savedItems = savedMeal.items as SavedMealItem[];
    let cal = 0, protein = 0;
    for (const si of savedItems) {
      const food = foodMap.get(si.foodId);
      if (!food) continue;
      const n = calculateNutrition(food, si.amount);
      cal += n.calories;
      protein += n.protein;
    }
    return { cal: Math.round(cal), protein: Math.round(protein) };
  }

  const getCatName = (cat: typeof categories[number]) => {
    return locale === "en" ? cat.nameEn : cat.nameAr;
  };

  const getServingLabel = (food: FoodItem) => {
    return locale === "en" ? food.defaultServing.labelEn : food.defaultServing.labelAr;
  };

  return (
    <div className="space-y-4">
      {/* Floating meal summary bar */}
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

      {/* Quick Meals Section — always visible */}
      {!loadingSavedMeals && (
        <div className="rounded-2xl border border-accent-primary/20 bg-accent-primary/5 p-4">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-bold">{t("quickMeals")}</h2>
            {savedMeals.length > 0 && (
              <span className="text-[10px] text-muted">{savedMeals.length} {t("items")}</span>
            )}
          </div>
          <p className="text-xs text-muted mb-3">{t("quickMealsDesc")}</p>

          {savedMeals.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/60 p-4 text-center">
              <p className="text-xs text-muted">{t("noQuickMeals")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {savedMeals.map((meal) => {
                const totals = getQuickMealTotals(meal);
                const itemCount = (meal.items as SavedMealItem[]).length;
                return (
                  <div
                    key={meal.id}
                    className="rounded-xl border border-border bg-card p-3 flex items-center gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold">{meal.name}</div>
                      <div className="text-[11px] text-muted mt-0.5">
                        {itemCount} {t("items")} · {totals.cal} {t("kcal")} · {totals.protein}{t("gram")} {t("proteinShort")}
                      </div>
                    </div>
                    <button
                      onClick={() => handleUseQuickMeal(meal)}
                      className="shrink-0 rounded-lg bg-accent-primary px-3 py-2 text-xs font-bold text-white"
                    >
                      {t("useQuickMeal")}
                    </button>
                    <button
                      onClick={() => handleDeleteQuickMeal(meal.id)}
                      className="shrink-0 text-xs text-red-500 font-bold px-1"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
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
                    <div className="text-[11px] text-accent-primary/80 font-medium mt-0.5">
                      {getServingLabel(food)} = {food.defaultServing.grams}{locale === "ar" ? "غ" : "g"}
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

                  {/* Toggle: Serving / Grams — segmented control */}
                  <div className="flex items-center gap-2.5 mt-2">
                    <div className="inline-flex rounded-full bg-border/40 p-0.5 gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (item.inputMode !== "serving") handleToggleMode(item.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
                          item.inputMode === "serving"
                            ? "bg-accent-primary/15 text-accent-primary"
                            : "bg-transparent text-muted/60 hover:text-muted"
                        }`}
                      >
                        <Utensils size={13} strokeWidth={item.inputMode === "serving" ? 2.5 : 1.8} />
                        <span>{locale === "ar" ? "حصة" : "Serving"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.inputMode !== "grams") handleToggleMode(item.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
                          item.inputMode === "grams"
                            ? "bg-accent-primary/15 text-accent-primary"
                            : "bg-transparent text-muted/60 hover:text-muted"
                        }`}
                      >
                        <Weight size={13} strokeWidth={item.inputMode === "grams" ? 2.5 : 1.8} />
                        <span>{locale === "ar" ? "وزن" : "Weight"}</span>
                      </button>
                    </div>
                    <span className="text-[10px] text-muted">
                      {item.inputMode === "serving"
                        ? `${getServingLabel(item.food)} = ${item.food.defaultServing.grams}${item.food.unit}`
                        : t("gramsMode")}
                    </span>
                  </div>

                  {item.inputMode === "serving" ? (
                    <>
                      {/* Quick serving counts */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {SERVING_QUICK_COUNTS.map((sc) => (
                          <button
                            key={sc}
                            onClick={() => handleServingCountChange(item.id, sc)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                              item.servingCount === sc
                                ? "bg-accent-primary text-white"
                                : "bg-card text-muted border border-border"
                            }`}
                          >
                            {sc} {sc === 1 ? t("serving") : t("servings")}
                          </button>
                        ))}
                      </div>
                      {/* Manual serving input */}
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="number"
                          min={0.25}
                          step="0.25"
                          inputMode="decimal"
                          value={item.servingCount}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (Number.isFinite(val) && val > 0) {
                              handleServingCountChange(item.id, val);
                            }
                          }}
                          className="w-20 rounded-lg border border-border bg-card px-2 py-1.5 text-sm text-center outline-none focus:border-accent-primary"
                        />
                        <span className="text-xs text-muted">
                          {getServingLabel(item.food)} = {item.amount}{item.food.unit}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Quick gram amounts */}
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
                      {/* Manual grams input */}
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
                    </>
                  )}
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

      {/* Save as Quick Meal Modal */}
      <Modal
        isOpen={showQuickMealSave}
        onClose={handleSkipQuickMealSave}
        title={t("saveAsQuickMeal")}
      >
        <div className="space-y-4">
          <p className="text-xs text-muted">{t("quickMealsDesc")}</p>

          <div>
            <label className="text-xs font-semibold text-muted mb-1.5 block">
              {t("quickMealName")}
            </label>
            <input
              type="text"
              value={quickMealName}
              onChange={(e) => setQuickMealName(e.target.value)}
              placeholder={t("quickMealNamePlaceholder")}
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none transition focus:border-accent-primary"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSaveQuickMeal}
              disabled={savingQuickMeal || !quickMealName.trim()}
              className="flex-1 rounded-xl bg-accent-primary py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {savingQuickMeal ? t("saving") : t("save")}
            </button>
            <button
              onClick={handleSkipQuickMealSave}
              className="rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-muted"
            >
              {t("skip")}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
