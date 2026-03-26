"use client";

import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import CalendarView from "@/components/history/CalendarView";
import WeeklyChart from "@/components/history/WeeklyChart";
import DayDetail from "@/components/history/DayDetail";

export default function HistoryPage() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [goal, setGoal] = useState(2000);

  useEffect(() => {
    const start = format(subDays(new Date(), 6), "yyyy-MM-dd");
    const end = format(new Date(), "yyyy-MM-dd");

    fetch(`/api/history/range?start=${start}&end=${end}`)
      .then((r) => r.json())
      .then((data) => {
        setWeeklyData(data.dailyTotals || []);
      })
      .catch(() => {});

    fetch("/api/dashboard/today")
      .then((r) => r.json())
      .then((data) => {
        if (data.goals?.cal) setGoal(data.goals.cal);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="pt-6">
        <h1 className="text-xl font-black">التاريخ 📅</h1>
        <p className="text-sm text-muted">تتبع وجباتك اليومية</p>
      </div>

      {/* Weekly chart */}
      <WeeklyChart data={weeklyData} goal={goal} />

      {/* Calendar */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <CalendarView
          onSelectDay={setSelectedDate}
          selectedDate={selectedDate}
        />
      </div>

      {/* Day detail modal */}
      <DayDetail
        date={selectedDate}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  );
}
