interface Insight {
  type: "success" | "warning" | "info";
  message: string;
}

interface NutritionInsightsProps {
  insights: Insight[];
}

const insightStyles: Record<
  Insight["type"],
  {
    container: string;
    iconWrap: string;
    icon: string;
    title: string;
    label: string;
  }
> = {
  success: {
    container:
      "border border-accent-green/20 bg-accent-green/10 text-text-primary",
    iconWrap: "bg-accent-green/15 text-accent-green",
    icon: "✓",
    title: "أنت ماشي بشكل ممتاز",
    label: "إشارة إيجابية",
  },
  warning: {
    container:
      "border border-accent-yellow/25 bg-accent-yellow/10 text-text-primary",
    iconWrap: "bg-accent-yellow/15 text-accent-yellow",
    icon: "!",
    title: "يوجد شيء يحتاج تعديل",
    label: "تنبيه",
  },
  info: {
    container:
      "border border-accent-blue/20 bg-accent-blue/10 text-text-primary",
    iconWrap: "bg-accent-blue/15 text-accent-blue",
    icon: "i",
    title: "معلومة مفيدة لليوم",
    label: "ملاحظة",
  },
};

export default function NutritionInsights({
  insights,
}: NutritionInsightsProps) {
  if (insights.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-lg font-bold text-text-secondary">
            ⊙
          </div>

          <div className="text-right">
            <p className="text-sm font-black text-text-primary">ملخص اليوم</p>
            <p className="text-xs text-muted">
              أضف أول وجبة ليبدأ النظام بإعطائك ملاحظات ذكية
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-border bg-card p-4 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <div className="text-right">
            <h3 className="text-sm font-black text-text-primary">
              ملاحظات اليوم الذكية
            </h3>
            <p className="text-xs text-muted">
              رسائل سريعة تساعدك تفهم وضعك الغذائي اليوم
            </p>
          </div>

          <div className="rounded-2xl bg-surface px-3 py-2 text-center">
            <p className="text-base font-black text-text-primary">
              {insights.length}
            </p>
            <p className="text-[10px] text-muted">ملاحظات</p>
          </div>
        </div>
      </div>

      {insights.map((insight, index) => {
        const style = insightStyles[insight.type];

        return (
          <div
            key={`${insight.type}-${index}`}
            className={`rounded-3xl p-4 shadow-soft ${style.container}`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${style.iconWrap}`}
              >
                <span aria-hidden="true">{style.icon}</span>
              </div>

              <div className="min-w-0 flex-1 text-right">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-bold text-text-secondary">
                    {style.label}
                  </span>

                  <p className="text-sm font-black text-text-primary">
                    {style.title}
                  </p>
                </div>

                <p className="mt-2 text-sm leading-7 text-text-secondary">
                  {insight.message}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}