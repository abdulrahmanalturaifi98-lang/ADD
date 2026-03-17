"use client";

import { FoodItem } from "@/lib/foodDatabase";

interface MealCardProps {
  food: FoodItem;
  amount: number;
  onAmountChange: (amount: number) => void;
  onAdd: () => void;
}

export default function MealCard({
  food,
  amount,
  onAmountChange,
  onAdd,
}: MealCardProps) {
  const factor = amount / 100;

  const nutrition = {
    cal: +(food.cal * factor).toFixed(1),
    protein: +(food.protein * factor).toFixed(1),
    carb: +(food.carb * factor).toFixed(1),
    fat: +(food.fat * factor).toFixed(1),
    fiber: +(food.fiber * factor).toFixed(1),
  };

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <div className="text-lg font-bold text-gray-900">{food.displayName}</div>

        <div className="mt-1 text-sm text-gray-500">
          {food.sourceType === "branded"
            ? `منتج موثّق${food.brand ? ` • ${food.brand}` : ""}`
            : "صنف عام"}
        </div>

        {food.sourceName ? (
          <div className="mt-2 text-xs text-gray-400">
            المصدر: {food.sourceName}
          </div>
        ) : null}
      </div>

      <div className="mb-5">
        <div className="mb-2 text-sm font-medium text-gray-700">
          الكمية ({food.unit})
        </div>

        <input
          type="number"
          min={1}
          step={1}
          value={amount}
          onChange={(e) => onAmountChange(Number(e.target.value) || 0)}
          className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          {food.quickAmounts.map((quickAmount) => (
            <button
              key={quickAmount}
              type="button"
              onClick={() => onAmountChange(quickAmount)}
              className={`rounded-full px-3 py-1.5 text-sm transition ${
                amount === quickAmount
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {quickAmount}
              {food.unit}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <NutritionBox label="السعرات" value={nutrition.cal} unit="kcal" />
        <NutritionBox label="بروتين" value={nutrition.protein} unit="غ" />
        <NutritionBox label="كارب" value={nutrition.carb} unit="غ" />
        <NutritionBox label="دهون" value={nutrition.fat} unit="غ" />
        <NutritionBox label="ألياف" value={nutrition.fiber} unit="غ" />
      </div>

      <button
        type="button"
        onClick={onAdd}
        disabled={amount <= 0}
        className="w-full rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        إضافة إلى الوجبة
      </button>
    </div>
  );
}

interface NutritionBoxProps {
  label: string;
  value: number;
  unit: string;
}

function NutritionBox({ label, value, unit }: NutritionBoxProps) {
  return (
    <div className="rounded-2xl bg-gray-50 p-3 text-center">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="mt-1 text-base font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-400">{unit}</div>
    </div>
  );
}