"use client";

import { useAppStore } from "@/lib/store";
import clsx from "clsx";

export default function WaterTracker() {
  const { waterGlasses, addWaterGlass, removeWaterGlass } = useAppStore();
  const glasses = Array.from({ length: 8 }, (_, i) => i);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-accent-blue">
          💧 الماء
        </span>
        <span className="text-xs text-muted">
          {waterGlasses * 250} مل / 2000 مل
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {glasses.map((i) => (
          <button
            key={i}
            onClick={() => {
              if (i < waterGlasses) {
                removeWaterGlass();
              } else {
                addWaterGlass();
              }
            }}
            className={clsx(
              "flex-1 h-10 rounded-lg border transition-all duration-300 active:scale-95",
              i < waterGlasses
                ? "bg-accent-blue/30 border-accent-blue/50"
                : "bg-card border-border"
            )}
          >
            <span className="text-lg">{i < waterGlasses ? "💧" : "○"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
