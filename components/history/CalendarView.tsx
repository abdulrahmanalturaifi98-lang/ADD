"use client";

import { useState, useEffect } from "react";
import { format, startOfMonth, endOfMonth, getDay, addMonths, subMonths } from "date-fns";
import { ar } from "date-fns/locale";
import { isFutureDay, isToday } from "@/lib/dateUtils";
import clsx from "clsx";

interface DaySummary {
  date: string;
  totalCal: number;
  mealCount: number;
}

interface CalendarViewProps {
  onSelectDay: (date: string) => void;
  selectedDate: string | null;
}

const weekDays = ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];

export default function CalendarView({ onSelectDay, selectedDate }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [summaries, setSummaries] = useState<DaySummary[]>([]);

  useEffect(() => {
    const start = format(startOfMonth(currentMonth), "yyyy-MM-dd");
    const end = format(endOfMonth(currentMonth), "yyyy-MM-dd");

    fetch(`/api/history/range?start=${start}&end=${end}`)
      .then((r) => r.json())
      .then((data) => setSummaries(data.dailyTotals || []))
      .catch(() => {});
  }, [currentMonth]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDow = getDay(monthStart);

  const days: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }

  const getDayStatus = (date: Date) => {
    if (isFutureDay(date)) return "future";
    const dateStr = format(date, "yyyy-MM-dd");
    const summary = summaries.find((s) => s.date === dateStr);
    if (summary && summary.mealCount > 0) return "logged";
    if (isToday(date)) return "today";
    return "missed";
  };

  return (
    <div className="space-y-3">
      {/* Month navigation */}
      <div className="flex items-center justify-between px-2">
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-card border border-border text-muted"
        >
          ←
        </button>
        <h3 className="text-lg font-bold">
          {format(currentMonth, "MMMM yyyy", { locale: ar })}
        </h3>
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-card border border-border text-muted"
        >
          →
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 text-center">
        {weekDays.map((day) => (
          <span key={day} className="text-xs text-muted font-semibold py-1">
            {day}
          </span>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => {
          if (!day)
            return <div key={`empty-${i}`} className="h-10" />;

          const status = getDayStatus(day);
          const dateStr = format(day, "yyyy-MM-dd");
          const isSelected = selectedDate === dateStr;

          return (
            <button
              key={dateStr}
              onClick={() => status !== "future" && onSelectDay(dateStr)}
              disabled={status === "future"}
              className={clsx(
                "h-10 rounded-lg flex flex-col items-center justify-center text-xs font-semibold transition-colors relative",
                isSelected && "ring-2 ring-accent-green",
                status === "future" && "text-muted/30",
                status === "logged" && "text-text-primary",
                status === "missed" && "text-muted",
                status === "today" && "text-accent-green"
              )}
            >
              <span>{day.getDate()}</span>
              {status === "logged" && (
                <div className="w-1.5 h-1.5 rounded-full bg-accent-green absolute bottom-1" />
              )}
              {status === "missed" && !isToday(day) && (
                <div className="w-1.5 h-1.5 rounded-full bg-accent-red/50 absolute bottom-1" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
