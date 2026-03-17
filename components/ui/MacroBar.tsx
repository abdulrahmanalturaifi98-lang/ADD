"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

interface MacroBarProps {
  label: string;
  current: number;
  goal: number;
  color: "orange" | "yellow" | "green";
  delay?: number;
  unit?: string;
}

const colorMap = {
  orange: {
    track: "bg-orange-50",
    fill: "bg-orange-400",
    text: "text-orange-600",
    soft: "bg-orange-50",
  },
  yellow: {
    track: "bg-yellow-50",
    fill: "bg-yellow-400",
    text: "text-yellow-600",
    soft: "bg-yellow-50",
  },
  green: {
    track: "bg-teal-50",
    fill: "bg-teal-400",
    text: "text-teal-600",
    soft: "bg-teal-50",
  },
};

export default function MacroBar({
  label,
  current,
  goal,
  color,
  delay = 0,
  unit = "غ",
}: MacroBarProps) {
  const safeGoal = goal > 0 ? goal : 1;
  const percentage = Math.min((current / safeGoal) * 100, 100);
  const remaining = Math.max(goal - current, 0);
  const colors = colorMap[color];

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const getStatus = () => {
    if (current >= goal) return "مكتمل";
    if (percentage >= 75) return "قريب";
    return `متبقي ${Math.round(remaining)}${unit}`;
  };

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card/50 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 text-right">
          <p className={clsx("text-sm font-bold", colors.text)}>{label}</p>
          <p className="text-[11px] text-muted-soft">{getStatus()}</p>
        </div>

        <div className="text-left">
          <p className="text-sm font-black text-text-primary">
            {Math.round(current)}
            <span className="mr-1 text-xs font-semibold text-muted">{unit}</span>
          </p>
          <p className="text-[11px] text-muted">من {goal}{unit}</p>
        </div>
      </div>

      <div className={clsx("h-2.5 overflow-hidden rounded-full", colors.track)}>
        <div
          className={clsx(
            "h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out",
            colors.fill
          )}
          style={{ width: mounted ? `${percentage}%` : "0%" }}
        />
      </div>
    </div>
  );
}