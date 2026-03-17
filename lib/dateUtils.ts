import { format, formatDistanceToNow, startOfDay, subDays, isAfter, isBefore, isSameDay } from "date-fns";
import { ar } from "date-fns/locale";

export function formatArabicDate(date: Date): string {
  return format(date, "EEEE، d MMMM yyyy", { locale: ar });
}

export function formatTimeAgo(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true, locale: ar });
}

export function formatShortDate(date: Date): string {
  return format(date, "d MMM", { locale: ar });
}

export function getTodayRange() {
  const start = startOfDay(new Date());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export function getDateRange(dateStr: string) {
  const start = startOfDay(new Date(dateStr));
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start, end };
}

export function calculateStreak(mealDates: Date[]): number {
  if (mealDates.length === 0) return 0;

  const uniqueDays = new Set<string>();
  mealDates.forEach((d) => {
    uniqueDays.add(format(startOfDay(d), "yyyy-MM-dd"));
  });

  const sortedDays = Array.from(uniqueDays).sort().reverse();
  const today = format(startOfDay(new Date()), "yyyy-MM-dd");
  const yesterday = format(startOfDay(subDays(new Date(), 1)), "yyyy-MM-dd");

  // streak must include today or yesterday
  if (sortedDays[0] !== today && sortedDays[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const current = new Date(sortedDays[i - 1]);
    const prev = new Date(sortedDays[i]);
    const diffDays = Math.round(
      (current.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days: Date[] = [];

  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    days.push(new Date(d));
  }

  return days;
}

export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function isFutureDay(date: Date): boolean {
  return isAfter(startOfDay(date), startOfDay(new Date()));
}
