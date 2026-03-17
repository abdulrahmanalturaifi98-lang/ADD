"use client";

import { useEffect, useState } from "react";

interface ProgressRingProps {
  current: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export default function ProgressRing({
  current,
  goal,
  size = 200,
  strokeWidth = 14,
}: ProgressRingProps) {
  const [mounted, setMounted] = useState(false);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const percentage = Math.min((current / goal) * 100, 120);
  const offset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    setMounted(true);
  }, []);

  const getColor = () => {
    const pct = (current / goal) * 100;

    if (pct > 110) return "#EF4444";
    if (pct >= 95) return "#F59E0B";
    if (pct >= 70) return "#22C55E";

    return "#38BDF8";
  };

  const color = getColor();

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
      >
        {/* Background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />

        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={mounted ? offset : circumference}
          style={{
            transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)",
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute flex flex-col items-center justify-center">
        <span
          className="text-4xl font-black"
          style={{ color }}
        >
          {Math.round(current)}
        </span>

        <span className="text-sm text-muted">
          / {goal} سعرة
        </span>

        <span className="text-xs text-muted-soft mt-1">
          {Math.round(percentage)}%
        </span>
      </div>
    </div>
  );
}