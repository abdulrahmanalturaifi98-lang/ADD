"use client";

interface StreakBadgeProps {
  streak: number;
}

export default function StreakBadge({ streak }: StreakBadgeProps) {
  if (streak === 0) return null;

  return (
    <div className="inline-flex items-center gap-1.5 bg-accent-orange/15 border border-accent-orange/30 text-accent-orange px-3 py-1.5 rounded-full">
      <span className="text-lg">🔥</span>
      <span className="font-bold text-sm">{streak} يوم متواصل</span>
    </div>
  );
}
