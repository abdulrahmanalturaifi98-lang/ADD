"use client";

import { FoodItem } from "@/lib/foodDatabase";
import { calculateNutrition } from "@/lib/calculations";

interface WeightPanelProps {
  food: FoodItem;
  amount: number;
  onChange: (value: number) => void;
}

interface NutritionCardProps {
  label: string;
  value: number;
  unit: string;
}

function NutritionCard({ label, value, unit }: NutritionCardProps) {
  return (
    <div className="rounded-xl border p-3 flex flex-col items-center justify-center">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
      <span className="text-xs text-gray-400">{unit}</span>
    </div>
  );
}

export default function WeightPanel({
  food,
  amount,
  onChange,
}: WeightPanelProps) {
  const nutrition = calculateNutrition(food, amount);
  const unitLabel = food.unit === "ml" ? "مل" : "غ";
  const quickAmounts = food.quickAmounts ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2">
        <label className="text-sm text-gray-500">الكمية ({unitLabel})</label>

        <input
          type="number"
          value={amount}
          min={0}
          step={1}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full rounded-xl border px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {quickAmounts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {quickAmounts.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              className="rounded-xl bg-gray-100 px-3 py-2 text-sm hover:bg-gray-200"
            >
              {value} {unitLabel}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-3">
        <NutritionCard label="السعرات" value={nutrition.calories} unit="kcal" />
        <NutritionCard label="بروتين" value={nutrition.protein} unit="g" />
        <NutritionCard label="كربوهيدرات" value={nutrition.carb} unit="g" />
        <NutritionCard label="دهون" value={nutrition.fat} unit="g" />
        <NutritionCard label="ألياف" value={nutrition.fiber} unit="g" />
      </div>
    </div>
  );
}