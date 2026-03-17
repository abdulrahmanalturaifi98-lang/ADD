"use client";

import MacroBar from "@/components/ui/MacroBar";

interface MacroBarsProps {
  protein: { current: number; goal: number };
  carbs: { current: number; goal: number };
  fat: { current: number; goal: number };
}

export default function MacroBars({ protein, carbs, fat }: MacroBarsProps) {
  const completedCount = [protein, carbs, fat].filter(
    (m) => m.current >= m.goal
  ).length;

  return (
    <div className="space-y-4 px-1">
      <div className="flex items-center justify-between">
        <div className="text-right">
          <h3 className="text-base font-black text-text-primary">الماكروز اليوم</h3>
          <p className="text-xs text-muted">
            متابعة البروتين والكربوهيدرات والدهون
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card-elevated px-3 py-2 text-center">
          <p className="text-sm font-black text-accent-primary">
            {completedCount}/3
          </p>
          <p className="text-[10px] text-muted">مكتمل</p>
        </div>
      </div>

      <div className="space-y-3">
        <MacroBar
          label="بروتين"
          current={protein.current}
          goal={protein.goal}
          color="orange"
          delay={0}
        />

        <MacroBar
          label="كربوهيدرات"
          current={carbs.current}
          goal={carbs.goal}
          color="yellow"
          delay={120}
        />

        <MacroBar
          label="دهون"
          current={fat.current}
          goal={fat.goal}
          color="green"
          delay={240}
        />
      </div>
    </div>
  );
}