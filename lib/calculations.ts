import { FoodItem } from "./foodDatabase";

export interface NutritionValues {
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  fiber: number;
}

export interface MealItemData {
  foodName: string;
  foodEmoji: string;
  category: string;
  amount: number;
  unit: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  fiber: number;
}

function roundToOne(value: number): number {
  return Math.round(value * 10) / 10;
}

function roundCalories(value: number): number {
  return Math.round(value);
}

function safeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return fallback;
}

/**
 * الحساب الأساسي الحالي:
 * جميع القيم في قاعدة البيانات مبنية على 100g أو 100ml
 * لذلك نحسب مباشرة على هذا الأساس.
 */
export function calculateNutrition(food: FoodItem, amount: number): NutritionValues {
  const normalizedAmount = Math.max(0, safeNumber(amount, 0));
  const factor = normalizedAmount / 100;

  return {
    calories: roundCalories(safeNumber(food.cal) * factor),
    protein: roundToOne(safeNumber(food.protein) * factor),
    carb: roundToOne(safeNumber(food.carb) * factor),
    fat: roundToOne(safeNumber(food.fat) * factor),
    fiber: roundToOne(safeNumber(food.fiber) * factor),
  };
}

/**
 * تجهيز ملخص سريع للعنصر الغذائي
 * يفيد لاحقًا لو احتجناه في البطاقات أو نافذة الإضافة.
 */
export function getFoodReferenceLabel(food: FoodItem): string {
  if (food.unit === "ml") {
    return `لكل 100 مل`;
  }

  return `لكل 100 غ`;
}

/**
 * يعرض بيانات المصدر بشكل مختصر
 */
export function getFoodSourceLabel(food: FoodItem): string {
  if (food.sourceType === "branded") {
    if (food.brand?.trim()) {
      return `منتج شركة · ${food.brand}`;
    }
    return "منتج شركة";
  }

  if (food.sourceName?.trim()) {
    return food.sourceName;
  }

  return "مرجع غذائي عام";
}

/**
 * يفيدنا لاحقًا عند بناء شاشة تفاصيل أكثر احترافية
 */
export function hasVerifiedSource(food: FoodItem): boolean {
  return Boolean(food.sourceUrl || food.sourceVerifiedAt || food.sourceName);
}

export function calculateMealTotals(items: MealItemData[]) {
  return items.reduce(
    (acc, item) => ({
      totalCal: acc.totalCal + roundCalories(safeNumber(item.calories)),
      totalProtein: roundToOne(acc.totalProtein + safeNumber(item.protein)),
      totalCarb: roundToOne(acc.totalCarb + safeNumber(item.carb)),
      totalFat: roundToOne(acc.totalFat + safeNumber(item.fat)),
      totalFiber: roundToOne(acc.totalFiber + safeNumber(item.fiber)),
    }),
    {
      totalCal: 0,
      totalProtein: 0,
      totalCarb: 0,
      totalFat: 0,
      totalFiber: 0,
    }
  );
}

export function getPercentage(current: number, goal: number): number {
  const safeCurrent = safeNumber(current, 0);
  const safeGoal = safeNumber(goal, 0);

  if (safeGoal <= 0) return 0;
  return Math.round((safeCurrent / safeGoal) * 100);
}

export function getRemainingValue(current: number, goal: number): number {
  const safeCurrent = safeNumber(current, 0);
  const safeGoal = safeNumber(goal, 0);

  return roundToOne(Math.max(0, safeGoal - safeCurrent));
}

export function getExceededValue(current: number, goal: number): number {
  const safeCurrent = safeNumber(current, 0);
  const safeGoal = safeNumber(goal, 0);

  return roundToOne(Math.max(0, safeCurrent - safeGoal));
}