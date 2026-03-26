export interface DailySummary {
  calories: number;
  calorieGoal: number;
  protein: number;
  proteinGoal: number;
  carbs: number;
  fat: number;
}

export interface Insight {
  type: "success" | "warning" | "info";
  message: string;
}

export function generateInsights(data: DailySummary): Insight[] {
  const insights: Insight[] = [];

  const calorieProgress =
    data.calorieGoal > 0 ? data.calories / data.calorieGoal : 0;
  const proteinProgress =
    data.proteinGoal > 0 ? data.protein / data.proteinGoal : 0;

  if (calorieProgress < 0.4) {
    insights.push({
      type: "info",
      message: "يومك ما زال في بدايته، يمكنك إضافة وجبة متوازنة.",
    });
  }

  if (calorieProgress >= 0.9 && calorieProgress <= 1.1) {
    insights.push({
      type: "success",
      message: "ممتاز! أنت قريب جدًا من هدف السعرات اليوم.",
    });
  }

  if (calorieProgress > 1.2) {
    insights.push({
      type: "warning",
      message: "تجاوزت هدف السعرات اليوم، حاول تخفيف الوجبات القادمة.",
    });
  }

  if (proteinProgress < 0.5) {
    insights.push({
      type: "warning",
      message: "كمية البروتين منخفضة، حاول إضافة دجاج أو بيض أو تونة.",
    });
  }

  if (proteinProgress >= 1) {
    insights.push({
      type: "success",
      message: "رائع! وصلت إلى هدف البروتين اليوم.",
    });
  }

  if (data.carbs > data.calorieGoal * 0.5) {
    insights.push({
      type: "info",
      message: "نسبة الكربوهيدرات مرتفعة قليلًا اليوم.",
    });
  }

  if (data.fat > data.calorieGoal * 0.35) {
    insights.push({
      type: "info",
      message: "حاول تقليل الدهون قليلًا للحفاظ على التوازن.",
    });
  }

  return insights;
}