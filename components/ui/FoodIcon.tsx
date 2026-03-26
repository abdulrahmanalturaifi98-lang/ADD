"use client";

import {
  Drumstick,
  Wheat,
  Leaf,
  Apple,
  Milk,
  Droplet,
  Cookie,
  Utensils
} from "lucide-react";

type Props = {
  category: string;
  size?: number;
};

export default function FoodIcon({ category, size = 20 }: Props) {

  const baseClass =
    "flex items-center justify-center rounded-xl p-2";

  switch (category) {

    case "protein":
      return (
        <div className={`${baseClass} bg-red-50`}>
          <Drumstick size={size} className="text-red-500" />
        </div>
      );

    case "carbs":
      return (
        <div className={`${baseClass} bg-yellow-50`}>
          <Wheat size={size} className="text-yellow-600" />
        </div>
      );

    case "vegetables":
      return (
        <div className={`${baseClass} bg-green-50`}>
          <Leaf size={size} className="text-green-600" />
        </div>
      );

    case "fruits":
      return (
        <div className={`${baseClass} bg-rose-50`}>
          <Apple size={size} className="text-rose-500" />
        </div>
      );

    case "dairy":
      return (
        <div className={`${baseClass} bg-blue-50`}>
          <Milk size={size} className="text-blue-500" />
        </div>
      );

    case "fats":
      return (
        <div className={`${baseClass} bg-amber-50`}>
          <Droplet size={size} className="text-amber-600" />
        </div>
      );

    case "snacks":
      return (
        <div className={`${baseClass} bg-purple-50`}>
          <Cookie size={size} className="text-purple-600" />
        </div>
      );

    default:
      return (
        <div className={`${baseClass} bg-gray-50`}>
          <Utensils size={size} className="text-gray-600" />
        </div>
      );
  }
}