/**
 * حساب الأهداف الغذائية اليومية باستخدام معادلة Mifflin-St Jeor
 */

export type Gender = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "veryActive";
export type WeightGoal = "lose" | "maintain" | "gain";

const activityMultipliers: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

/**
 * حساب BMR باستخدام Mifflin-St Jeor
 */
function calculateBMR(gender: Gender, weight: number, height: number, age: number): number {
  if (gender === "male") {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  return 10 * weight + 6.25 * height - 5 * age - 161;
}

/**
 * حساب TDEE (إجمالي الطاقة اليومية)
 */
function calculateTDEE(bmr: number, activity: ActivityLevel): number {
  return bmr * activityMultipliers[activity];
}

export interface DailyGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

/**
 * حساب الأهداف الغذائية اليومية كاملة
 */
export function calculateDailyGoals(
  gender: Gender,
  weight: number,
  height: number,
  age: number,
  activity: ActivityLevel,
  goal: WeightGoal
): DailyGoals {
  const bmr = calculateBMR(gender, weight, height, age);
  const tdee = calculateTDEE(bmr, activity);

  let targetCalories: number;
  switch (goal) {
    case "lose":
      targetCalories = tdee - 500; // عجز 500 سعرة
      break;
    case "gain":
      targetCalories = tdee + 300; // فائض 300 سعرة
      break;
    default:
      targetCalories = tdee;
  }

  targetCalories = Math.max(1200, Math.round(targetCalories));

  // توزيع الماكروز
  let proteinRatio: number;
  let fatRatio: number;

  switch (goal) {
    case "lose":
      proteinRatio = 0.35; // بروتين عالي للحفاظ على العضلات
      fatRatio = 0.25;
      break;
    case "gain":
      proteinRatio = 0.25;
      fatRatio = 0.25;
      break;
    default:
      proteinRatio = 0.30;
      fatRatio = 0.25;
  }

  const carbRatio = 1 - proteinRatio - fatRatio;

  const protein = Math.round((targetCalories * proteinRatio) / 4); // 4 cal/g
  const fat = Math.round((targetCalories * fatRatio) / 9); // 9 cal/g
  const carbs = Math.round((targetCalories * carbRatio) / 4); // 4 cal/g

  return {
    calories: targetCalories,
    protein,
    carbs,
    fat,
  };
}
