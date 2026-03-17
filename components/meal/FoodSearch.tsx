"use client";

import { useMemo, useState } from "react";
import { FoodCategory, FoodItem, categories, searchFoods } from "@/lib/foodDatabase";

interface FoodSearchProps {
  selectedCategory: FoodCategory;
  onCategoryChange: (category: FoodCategory) => void;
  onSelectFood: (food: FoodItem) => void;
}

export default function FoodSearch({
  selectedCategory,
  onCategoryChange,
  onSelectFood,
}: FoodSearchProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    return searchFoods(query, selectedCategory);
  }, [query, selectedCategory]);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن صنف غذائي..."
          className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => {
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategoryChange(category.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${
                  isActive
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category.nameAr}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
            لا توجد نتائج مطابقة
          </div>
        ) : (
          results.map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => onSelectFood(food)}
              className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-right transition hover:border-green-400 hover:bg-green-50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-gray-900">{food.displayName}</div>

                  <div className="mt-1 text-xs text-gray-500">
                    {food.sourceType === "branded"
                      ? `منتج موثّق${food.brand ? ` • ${food.brand}` : ""}`
                      : "صنف عام"}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                    <span className="rounded-full bg-gray-100 px-2 py-1">
                      {food.cal} سعرة / 100{food.unit}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-1">
                      بروتين {food.protein}غ
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-1">
                      كارب {food.carb}غ
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-1">
                      دهون {food.fat}غ
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}