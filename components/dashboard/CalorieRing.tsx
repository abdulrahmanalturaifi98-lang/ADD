interface CalorieRingProps {
  consumed: number;
  goal: number;
}

export default function CalorieRing({
  consumed,
  goal,
}: CalorieRingProps) {
  const safeGoal = goal > 0 ? goal : 1;
  const progress = Math.min(consumed / safeGoal, 1);
  const remaining = Math.max(goal - consumed, 0);
  const percentage = Math.round((consumed / safeGoal) * 100);

  const radius = 72;
  const stroke = 14;
  const normalizedRadius = radius - stroke * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  const status =
    consumed === 0
      ? "ابدأ يومك بإضافة أول وجبة"
      : consumed < goal * 0.8
      ? "أنت في المسار الصحيح"
      : consumed <= goal
      ? "قريب جدًا من الهدف"
      : "تجاوزت الهدف اليومي";

  return (
    <div className="space-y-5 py-2">
      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-muted">السعرات اليومية</p>
        <h2 className="text-xl font-black text-text-primary">
          تقدمك الغذائي اليوم
        </h2>
        <p className="text-xs text-muted-soft">{status}</p>
      </div>

      <div className="flex justify-center">
        <div className="relative h-[210px] w-[210px]">
          <svg
            className="h-full w-full -rotate-90"
            viewBox="0 0 160 160"
            aria-label="Calorie progress ring"
          >
            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              stroke="currentColor"
              strokeWidth={stroke}
              fill="transparent"
              className="text-border"
            />

            <circle
              cx="80"
              cy="80"
              r={normalizedRadius}
              stroke="url(#calorieGradient)"
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: "stroke-dashoffset 0.5s ease",
              }}
            />

            <defs>
              <linearGradient
                id="calorieGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-xs font-semibold text-muted">المستهلك</p>
            <p className="mt-1 text-5xl font-black text-text-primary">
              {consumed}
            </p>
            <p className="text-sm text-muted">سعرة حرارية</p>

            <div className="mt-3 rounded-full bg-surface px-3 py-1 text-xs font-bold text-text-secondary">
              {percentage}% من الهدف
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-card-elevated p-4 text-center">
          <p className="text-xs text-muted">المتبقي</p>
          <p className="mt-1 text-2xl font-black text-accent-primary">
            {remaining}
          </p>
          <p className="text-[11px] text-muted-soft">حتى الهدف</p>
        </div>

        <div className="rounded-2xl border border-border bg-card-elevated p-4 text-center">
          <p className="text-xs text-muted">الهدف اليومي</p>
          <p className="mt-1 text-2xl font-black text-text-primary">
            {goal}
          </p>
          <p className="text-[11px] text-muted-soft">سعرة حرارية</p>
        </div>
      </div>
    </div>
  );
}