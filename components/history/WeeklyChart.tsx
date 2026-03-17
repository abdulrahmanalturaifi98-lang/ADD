"use client";

import { useMemo } from "react";
import { format, subDays } from "date-fns";
import { ar } from "date-fns/locale";
import clsx from "clsx";

interface DaySummary {
  date: string;
  totalCal: number;
}

interface WeeklyChartProps {
  data: DaySummary[];
  goal: number;
}

export default function WeeklyChart({ data, goal }: WeeklyChartProps) {
  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayData = data.find((d) => d.date === dateStr);
      days.push({
        date: dateStr,
        label: format(date, "EEE", { locale: ar }),
        calories: dayData?.totalCal || 0,
      });
    }
    return days;
  }, [data]);

  const maxCal = Math.max(...last7Days.map((d) => d.calories), goal);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-bold text-muted">آخر 7 أيام</h3>
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-end justify-between gap-2 h-32 relative">
          {/* Goal line */}
          <div
            className="absolute left-0 right-0 border-t border-dashed border-accent-green/30"
            style={{
              bottom: `${(goal / maxCal) * 100}%`,
            }}
          >
            <span className="absolute -top-4 left-0 text-[10px] text-accent-green/50">
              {goal}
            </span>
          </div>

          {last7Days.map((day) => {
            const height = maxCal > 0 ? (day.calories / maxCal) * 100 : 0;
            const overGoal = day.calories > goal;
            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center gap-1"
              >
                <span className="text-[10px] text-muted font-semibold">
                  {day.calories > 0 ? day.calories : ""}
                </span>
                <div className="w-full flex items-end h-20">
                  <div
                    className={clsx(
                      "w-full rounded-t-md transition-all duration-500",
                      overGoal ? "bg-accent-red" : "bg-accent-green",
                      day.calories === 0 && "bg-border"
                    )}
                    style={{
                      height: `${Math.max(height, day.calories > 0 ? 8 : 4)}%`,
                    }}
                  />
                </div>
                <span className="text-[10px] text-muted">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
