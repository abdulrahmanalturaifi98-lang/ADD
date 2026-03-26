export type FoodCategory =
  | "all"
  | "protein"
  | "carbs"
  | "vegetables"
  | "fruits"
  | "dairy"
  | "fats"
  | "snacks"
  | "dishes";

export type FoodSourceType = "generic" | "branded" | "official-dish";

export type FoodUnit = "g" | "ml";

export type FoodCuisine =
  | "general"
  | "saudi"
  | "gulf"
  | "arabic"
  | "international";

export interface PortionOption {
  label: string;
  amount: number;
}

export interface ServingInfo {
  labelAr: string;
  labelEn: string;
  grams: number;
}

export interface FoodItem {
  id: string;

  // العرض
  name: string;
  brand?: string;
  displayName: string;

  // التصنيف
  cat: Exclude<FoodCategory, "all">;
  sourceType: FoodSourceType;
  cuisine?: FoodCuisine;

  // البيانات الغذائية لكل 100g أو 100ml
  cal: number;
  protein: number;
  carb: number;
  fat: number;
  fiber: number;

  // وحدة الإدخال الافتراضية
  unit: FoodUnit;

  // الحصة الافتراضية المنزلية
  defaultServing: ServingInfo;

  // أوزان سريعة
  quickAmounts: number[];

  // حصص جاهزة
  portionOptions?: PortionOption[];

  // مرادفات للبحث
  aliases?: string[];

  // بيانات المصدر
  servingSize?: number;
  servingUnit?: "g" | "ml" | "piece";
  servingsPerContainer?: number;
  gtin?: string;
  sourceName?: string;
  sourceUrl?: string;
  sourceVerifiedAt?: string;
  sourceConfidence?: "high" | "medium" | "low";
  isVerified?: boolean;

  // تحسينات تجربة البحث
  searchBoost?: number;
  isFeatured?: boolean;
  notes?: string;
}

export const categories = [
  { id: "all", nameAr: "الكل", nameEn: "All" },
  { id: "protein", nameAr: "بروتين", nameEn: "Protein" },
  { id: "carbs", nameAr: "نشويات", nameEn: "Carbs" },
  { id: "vegetables", nameAr: "خضار", nameEn: "Vegetables" },
  { id: "fruits", nameAr: "فواكه", nameEn: "Fruits" },
  { id: "dairy", nameAr: "ألبان", nameEn: "Dairy" },
  { id: "fats", nameAr: "دهون", nameEn: "Fats" },
  { id: "snacks", nameAr: "سناك", nameEn: "Snacks" },
  { id: "dishes", nameAr: "أطباق", nameEn: "Dishes" },
] as const;

function createFood(item: FoodItem): FoodItem {
  return {
    cuisine: "general",
    sourceConfidence: item.sourceType === "official-dish" ? "high" : "medium",
    isVerified: item.sourceType === "official-dish",
    searchBoost: 0,
    ...item,
  };
}

const genericFoods: FoodItem[] = [
  // =========================
  // بروتين
  // =========================
  createFood({
    id: "generic-chicken-breast",
    name: "صدر دجاج",
    displayName: "صدر دجاج",
    cat: "protein",
    sourceType: "generic",
    cal: 165,
    protein: 31,
    carb: 0,
    fat: 3.6,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "صدر متوسط", labelEn: "Medium breast", grams: 150 },
    quickAmounts: [80, 120, 150, 200],
    portionOptions: [
      { label: "نصف صدر", amount: 100 },
      { label: "صدر متوسط", amount: 150 },
      { label: "صدر كبير", amount: 200 },
    ],
    aliases: ["دجاج", "صدر", "صدر دجاج", "chicken breast", "chicken"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 12,
  }),
  createFood({
    id: "generic-chicken-thigh",
    name: "ورك دجاج منزوع الجلد",
    displayName: "ورك دجاج منزوع الجلد",
    cat: "protein",
    sourceType: "generic",
    cal: 177,
    protein: 24,
    carb: 0,
    fat: 8,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "ورك متوسط", labelEn: "Medium thigh", grams: 120 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["ورك دجاج", "فخذ دجاج", "chicken thigh"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-egg-whole",
    name: "بيض كامل",
    displayName: "بيض كامل",
    cat: "protein",
    sourceType: "generic",
    cal: 155,
    protein: 13,
    carb: 1.1,
    fat: 11,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "بيضة واحدة", labelEn: "1 egg", grams: 50 },
    quickAmounts: [50, 100, 150, 200],
    portionOptions: [
      { label: "بيضة واحدة", amount: 50 },
      { label: "بيضتان", amount: 100 },
      { label: "3 بيضات", amount: 150 },
    ],
    aliases: ["بيض", "egg", "eggs"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 10,
  }),
  createFood({
    id: "generic-egg-white",
    name: "بياض بيض",
    displayName: "بياض بيض",
    cat: "protein",
    sourceType: "generic",
    cal: 52,
    protein: 11,
    carb: 0.7,
    fat: 0.2,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "بياض بيضتين", labelEn: "2 egg whites", grams: 66 },
    quickAmounts: [60, 100, 150, 200],
    aliases: ["بياض", "بياض بيض", "egg white", "egg whites"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-beef-lean",
    name: "لحم بقري قليل الدهن",
    displayName: "لحم بقري قليل الدهن",
    cat: "protein",
    sourceType: "generic",
    cal: 176,
    protein: 26,
    carb: 0,
    fat: 8,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "قطعة متوسطة", labelEn: "Medium piece", grams: 120 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["لحم", "لحم بقري", "beef", "lean beef"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-ground-beef-lean",
    name: "لحم مفروم قليل الدهن",
    displayName: "لحم مفروم قليل الدهن",
    cat: "protein",
    sourceType: "generic",
    cal: 217,
    protein: 26,
    carb: 0,
    fat: 12,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "كوب صغير", labelEn: "Small cup", grams: 120 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["مفروم", "لحم مفروم", "ground beef"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-tuna-water",
    name: "تونة بالماء",
    displayName: "تونة بالماء",
    cat: "protein",
    sourceType: "generic",
    cal: 116,
    protein: 26,
    carb: 0,
    fat: 1,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "علبة صغيرة", labelEn: "Small can", grams: 85 },
    quickAmounts: [80, 100, 120, 160],
    aliases: ["تونة", "تونه", "tuna"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-salmon",
    name: "سلمون",
    displayName: "سلمون",
    cat: "protein",
    sourceType: "generic",
    cal: 208,
    protein: 20,
    carb: 0,
    fat: 13,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "فيليه متوسط", labelEn: "Medium fillet", grams: 150 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["سمك سلمون", "salmon"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-shrimp",
    name: "روبيان",
    displayName: "روبيان",
    cat: "protein",
    sourceType: "generic",
    cal: 99,
    protein: 24,
    carb: 0.2,
    fat: 0.3,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "حصة متوسطة", labelEn: "Medium serving", grams: 120 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["جمبري", "شريمب", "shrimp"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-turkey-breast",
    name: "صدر ديك رومي",
    displayName: "صدر ديك رومي",
    cat: "protein",
    sourceType: "generic",
    cal: 135,
    protein: 29,
    carb: 0,
    fat: 1.5,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "3 شرائح", labelEn: "3 slices", grams: 90 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["ديك رومي", "تركي", "turkey breast"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-whey-protein",
    name: "واي بروتين",
    displayName: "واي بروتين (عام)",
    cat: "protein",
    sourceType: "generic",
    cal: 400,
    protein: 80,
    carb: 8,
    fat: 6,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "سكوب", labelEn: "1 scoop", grams: 30 },
    quickAmounts: [20, 30, 40, 60],
    portionOptions: [
      { label: "سكوب", amount: 30 },
      { label: "سكوب ونصف", amount: 45 },
    ],
    aliases: ["whey", "whey protein", "بروتين", "بروتين باودر"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // نشويات
  // =========================
  createFood({
    id: "generic-rice-cooked",
    name: "رز مطبوخ",
    displayName: "رز مطبوخ",
    cat: "carbs",
    sourceType: "generic",
    cal: 130,
    protein: 2.7,
    carb: 28,
    fat: 0.3,
    fiber: 0.4,
    unit: "g",
    defaultServing: { labelAr: "كوب متوسط", labelEn: "Medium cup", grams: 180 },
    quickAmounts: [80, 120, 150, 200],
    portionOptions: [
      { label: "نصف كوب", amount: 80 },
      { label: "كوب صغير", amount: 120 },
      { label: "كوب متوسط", amount: 180 },
    ],
    aliases: ["رز", "rice", "cooked rice"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 8,
  }),
  createFood({
    id: "generic-oats",
    name: "شوفان",
    displayName: "شوفان",
    cat: "carbs",
    sourceType: "generic",
    cal: 389,
    protein: 16.9,
    carb: 66.3,
    fat: 6.9,
    fiber: 10.6,
    unit: "g",
    defaultServing: { labelAr: "نصف كوب جاف", labelEn: "½ cup dry", grams: 40 },
    quickAmounts: [30, 50, 80, 100],
    aliases: ["oats", "oatmeal", "شوفان"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 8,
  }),
  createFood({
    id: "generic-potato-boiled",
    name: "بطاطس مسلوقة",
    displayName: "بطاطس مسلوقة",
    cat: "carbs",
    sourceType: "generic",
    cal: 87,
    protein: 1.9,
    carb: 20.1,
    fat: 0.1,
    fiber: 1.8,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "Medium potato", grams: 150 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["بطاطس", "بطاط", "potato", "boiled potato"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-sweet-potato",
    name: "بطاطا حلوة",
    displayName: "بطاطا حلوة",
    cat: "carbs",
    sourceType: "generic",
    cal: 86,
    protein: 1.6,
    carb: 20.1,
    fat: 0.1,
    fiber: 3,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "Medium sweet potato", grams: 130 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["بطاطا", "sweet potato"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-pasta-cooked",
    name: "باستا مطبوخة",
    displayName: "باستا مطبوخة",
    cat: "carbs",
    sourceType: "generic",
    cal: 157,
    protein: 5.8,
    carb: 30.9,
    fat: 0.9,
    fiber: 1.8,
    unit: "g",
    defaultServing: { labelAr: "كوب مطبوخ", labelEn: "1 cup cooked", grams: 140 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["معكرونة", "مكرونة", "pasta"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-bread-wholewheat",
    name: "خبز أسمر",
    displayName: "خبز أسمر",
    cat: "carbs",
    sourceType: "generic",
    cal: 247,
    protein: 13,
    carb: 41,
    fat: 4.2,
    fiber: 7,
    unit: "g",
    defaultServing: { labelAr: "شريحة", labelEn: "1 slice", grams: 30 },
    quickAmounts: [30, 60, 90, 120],
    portionOptions: [
      { label: "شريحة", amount: 30 },
      { label: "شريحتان", amount: 60 },
    ],
    aliases: ["خبز", "توست", "توست اسمر", "brown bread", "bread"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-tortilla",
    name: "تورتيلا",
    displayName: "تورتيلا",
    cat: "carbs",
    sourceType: "generic",
    cal: 310,
    protein: 8,
    carb: 52,
    fat: 7,
    fiber: 3,
    unit: "g",
    defaultServing: { labelAr: "رغيف واحد", labelEn: "1 tortilla", grams: 45 },
    quickAmounts: [40, 60, 80, 100],
    aliases: ["راب", "wrap", "tortilla"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-quinoa-cooked",
    name: "كينوا مطبوخة",
    displayName: "كينوا مطبوخة",
    cat: "carbs",
    sourceType: "generic",
    cal: 120,
    protein: 4.4,
    carb: 21.3,
    fat: 1.9,
    fiber: 2.8,
    unit: "g",
    defaultServing: { labelAr: "كوب مطبوخ", labelEn: "1 cup cooked", grams: 185 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["كينوا", "quinoa"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // خضار
  // =========================
  createFood({
    id: "generic-broccoli",
    name: "بروكلي",
    displayName: "بروكلي",
    cat: "vegetables",
    sourceType: "generic",
    cal: 35,
    protein: 2.8,
    carb: 7,
    fat: 0.4,
    fiber: 3.3,
    unit: "g",
    defaultServing: { labelAr: "كوب مقطع", labelEn: "1 cup chopped", grams: 90 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["broccoli"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-cucumber",
    name: "خيار",
    displayName: "خيار",
    cat: "vegetables",
    sourceType: "generic",
    cal: 15,
    protein: 0.7,
    carb: 3.6,
    fat: 0.1,
    fiber: 0.5,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 120 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["cucumber"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-tomato",
    name: "طماطم",
    displayName: "طماطم",
    cat: "vegetables",
    sourceType: "generic",
    cal: 18,
    protein: 0.9,
    carb: 3.9,
    fat: 0.2,
    fiber: 1.2,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 125 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["بندورة", "tomato"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-lettuce",
    name: "خس",
    displayName: "خس",
    cat: "vegetables",
    sourceType: "generic",
    cal: 15,
    protein: 1.4,
    carb: 2.9,
    fat: 0.2,
    fiber: 1.3,
    unit: "g",
    defaultServing: { labelAr: "كوب مقطع", labelEn: "1 cup shredded", grams: 50 },
    quickAmounts: [30, 50, 80, 100],
    aliases: ["lettuce"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-bell-pepper",
    name: "فلفل رومي",
    displayName: "فلفل رومي",
    cat: "vegetables",
    sourceType: "generic",
    cal: 31,
    protein: 1,
    carb: 6,
    fat: 0.3,
    fiber: 2.1,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 120 },
    quickAmounts: [40, 80, 100, 150],
    aliases: ["فلفل", "فلفل حلو", "bell pepper"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-carrot",
    name: "جزر",
    displayName: "جزر",
    cat: "vegetables",
    sourceType: "generic",
    cal: 41,
    protein: 0.9,
    carb: 10,
    fat: 0.2,
    fiber: 2.8,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 60 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["carrot"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-zucchini",
    name: "كوسة",
    displayName: "كوسة",
    cat: "vegetables",
    sourceType: "generic",
    cal: 17,
    protein: 1.2,
    carb: 3.1,
    fat: 0.3,
    fiber: 1,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 120 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["كوسا", "zucchini"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // فواكه
  // =========================
  createFood({
    id: "generic-banana",
    name: "موز",
    displayName: "موز",
    cat: "fruits",
    sourceType: "generic",
    cal: 89,
    protein: 1.1,
    carb: 23,
    fat: 0.3,
    fiber: 2.6,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 120 },
    quickAmounts: [50, 100, 120, 150],
    aliases: ["banana"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 6,
  }),
  createFood({
    id: "generic-apple",
    name: "تفاح",
    displayName: "تفاح",
    cat: "fruits",
    sourceType: "generic",
    cal: 52,
    protein: 0.3,
    carb: 14,
    fat: 0.2,
    fiber: 2.4,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 180 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["apple"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-orange",
    name: "برتقال",
    displayName: "برتقال",
    cat: "fruits",
    sourceType: "generic",
    cal: 47,
    protein: 0.9,
    carb: 12,
    fat: 0.1,
    fiber: 2.4,
    unit: "g",
    defaultServing: { labelAr: "حبة متوسطة", labelEn: "1 medium", grams: 130 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["orange"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-berries",
    name: "توت مشكل",
    displayName: "توت مشكل",
    cat: "fruits",
    sourceType: "generic",
    cal: 57,
    protein: 0.7,
    carb: 14,
    fat: 0.3,
    fiber: 4,
    unit: "g",
    defaultServing: { labelAr: "كوب", labelEn: "1 cup", grams: 150 },
    quickAmounts: [50, 100, 125, 150],
    aliases: ["berries", "توت"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-dates",
    name: "تمر",
    displayName: "تمر",
    cat: "fruits",
    sourceType: "generic",
    cal: 282,
    protein: 2.5,
    carb: 75,
    fat: 0.4,
    fiber: 8,
    unit: "g",
    defaultServing: { labelAr: "3 حبات", labelEn: "3 dates", grams: 30 },
    quickAmounts: [20, 30, 40, 60],
    portionOptions: [
      { label: "حبتان", amount: 20 },
      { label: "3 حبات", amount: 30 },
      { label: "5 حبات", amount: 50 },
    ],
    aliases: ["dates", "date"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // ألبان
  // =========================
  createFood({
    id: "generic-skim-milk",
    name: "حليب خالي الدسم",
    displayName: "حليب خالي الدسم",
    cat: "dairy",
    sourceType: "generic",
    cal: 34,
    protein: 3.4,
    carb: 5,
    fat: 0.1,
    fiber: 0,
    unit: "ml",
    defaultServing: { labelAr: "كوب", labelEn: "1 cup", grams: 240 },
    quickAmounts: [100, 200, 250, 300],
    aliases: ["milk", "skim milk", "حليب"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-greek-yogurt",
    name: "زبادي يوناني",
    displayName: "زبادي يوناني",
    cat: "dairy",
    sourceType: "generic",
    cal: 97,
    protein: 9,
    carb: 3.9,
    fat: 5,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "علبة صغيرة", labelEn: "Small cup", grams: 150 },
    quickAmounts: [80, 120, 150, 200],
    aliases: ["greek yogurt", "يوناني", "زبادي"],
    sourceName: "Generic food reference",
    isFeatured: true,
    searchBoost: 5,
  }),
  createFood({
    id: "generic-cottage-cheese",
    name: "جبن قريش",
    displayName: "جبن قريش",
    cat: "dairy",
    sourceType: "generic",
    cal: 98,
    protein: 11,
    carb: 3.4,
    fat: 4.3,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "نصف كوب", labelEn: "½ cup", grams: 113 },
    quickAmounts: [50, 100, 150, 200],
    aliases: ["cottage cheese", "جبنة قريش"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-labneh-light",
    name: "لبنة لايت",
    displayName: "لبنة لايت",
    cat: "dairy",
    sourceType: "generic",
    cal: 150,
    protein: 9,
    carb: 6,
    fat: 9,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "ملعقتان كبيرتان", labelEn: "2 tbsp", grams: 30 },
    quickAmounts: [30, 50, 80, 100],
    aliases: ["لبنة", "labneh"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-low-fat-cheese",
    name: "جبن قليل الدسم",
    displayName: "جبن قليل الدسم",
    cat: "dairy",
    sourceType: "generic",
    cal: 210,
    protein: 30,
    carb: 2,
    fat: 10,
    fiber: 0,
    unit: "g",
    defaultServing: { labelAr: "شريحة", labelEn: "1 slice", grams: 28 },
    quickAmounts: [20, 40, 60, 80],
    aliases: ["cheese", "low fat cheese", "جبن لايت"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // دهون
  // =========================
  createFood({
    id: "generic-avocado",
    name: "أفوكادو",
    displayName: "أفوكادو",
    cat: "fats",
    sourceType: "generic",
    cal: 160,
    protein: 2,
    carb: 8.5,
    fat: 14.7,
    fiber: 6.7,
    unit: "g",
    defaultServing: { labelAr: "نصف حبة", labelEn: "½ avocado", grams: 68 },
    quickAmounts: [30, 50, 80, 100],
    aliases: ["avocado"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-olive-oil",
    name: "زيت زيتون",
    displayName: "زيت زيتون",
    cat: "fats",
    sourceType: "generic",
    cal: 884,
    protein: 0,
    carb: 0,
    fat: 100,
    fiber: 0,
    unit: "ml",
    defaultServing: { labelAr: "ملعقة طعام", labelEn: "1 tbsp", grams: 15 },
    quickAmounts: [5, 10, 15, 20],
    portionOptions: [
      { label: "ملعقة شاي", amount: 5 },
      { label: "ملعقة طعام", amount: 15 },
    ],
    aliases: ["olive oil"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-peanut-butter",
    name: "زبدة فول سوداني",
    displayName: "زبدة فول سوداني",
    cat: "fats",
    sourceType: "generic",
    cal: 588,
    protein: 25,
    carb: 20,
    fat: 50,
    fiber: 6,
    unit: "g",
    defaultServing: { labelAr: "ملعقتان كبيرتان", labelEn: "2 tbsp", grams: 32 },
    quickAmounts: [10, 20, 30, 40],
    aliases: ["peanut butter", "فول سوداني"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-almond-butter",
    name: "زبدة لوز",
    displayName: "زبدة لوز",
    cat: "fats",
    sourceType: "generic",
    cal: 614,
    protein: 21,
    carb: 19,
    fat: 56,
    fiber: 10,
    unit: "g",
    defaultServing: { labelAr: "ملعقتان كبيرتان", labelEn: "2 tbsp", grams: 32 },
    quickAmounts: [10, 20, 30, 40],
    aliases: ["almond butter"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-almonds",
    name: "لوز",
    displayName: "لوز",
    cat: "fats",
    sourceType: "generic",
    cal: 579,
    protein: 21,
    carb: 22,
    fat: 50,
    fiber: 12,
    unit: "g",
    defaultServing: { labelAr: "حفنة (23 حبة)", labelEn: "1 handful (23)", grams: 28 },
    quickAmounts: [10, 20, 30, 40],
    aliases: ["almonds", "almond"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-walnuts",
    name: "جوز",
    displayName: "جوز",
    cat: "fats",
    sourceType: "generic",
    cal: 654,
    protein: 15,
    carb: 14,
    fat: 65,
    fiber: 7,
    unit: "g",
    defaultServing: { labelAr: "حفنة (7 حبات)", labelEn: "1 handful (7)", grams: 28 },
    quickAmounts: [10, 20, 30, 40],
    aliases: ["walnut", "walnuts", "عين الجمل"],
    sourceName: "Generic food reference",
  }),

  // =========================
  // سناك
  // =========================
  createFood({
    id: "generic-popcorn-light",
    name: "فشار لايت",
    displayName: "فشار لايت",
    cat: "snacks",
    sourceType: "generic",
    cal: 387,
    protein: 12,
    carb: 78,
    fat: 4.5,
    fiber: 15,
    unit: "g",
    defaultServing: { labelAr: "كوب محمص", labelEn: "1 cup popped", grams: 8 },
    quickAmounts: [10, 20, 30, 40],
    aliases: ["popcorn", "فشار"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-hummus",
    name: "حمص",
    displayName: "حمص",
    cat: "snacks",
    sourceType: "generic",
    cal: 166,
    protein: 8,
    carb: 14,
    fat: 9.6,
    fiber: 6,
    unit: "g",
    defaultServing: { labelAr: "ربع كوب", labelEn: "¼ cup", grams: 60 },
    quickAmounts: [30, 50, 80, 100],
    aliases: ["hummus"],
    sourceName: "Generic food reference",
  }),
  createFood({
    id: "generic-protein-bar",
    name: "لوح بروتين",
    displayName: "لوح بروتين (عام)",
    cat: "snacks",
    sourceType: "generic",
    cal: 370,
    protein: 30,
    carb: 35,
    fat: 12,
    fiber: 6,
    unit: "g",
    defaultServing: { labelAr: "لوح واحد", labelEn: "1 bar", grams: 60 },
    quickAmounts: [30, 50, 60, 80],
    aliases: ["protein bar", "بار بروتين"],
    sourceName: "Generic food reference",
  }),
];

const officialDishFoods: FoodItem[] = [
  createFood({
    id: "official-saudi-chicken-kabsa",
    name: "كبسة دجاج",
    displayName: "كبسة دجاج",
    cat: "dishes",
    sourceType: "official-dish",
    cuisine: "saudi",
    cal: 152,
    protein: 11.2,
    carb: 17.4,
    fat: 4.1,
    fiber: 1.1,
    unit: "g",
    defaultServing: { labelAr: "صحن متوسط", labelEn: "Medium plate", grams: 250 },
    quickAmounts: [150, 250, 350, 450],
    portionOptions: [
      { label: "صحن صغير", amount: 150 },
      { label: "صحن متوسط", amount: 250 },
      { label: "صحن كبير", amount: 350 },
    ],
    aliases: ["كبسه", "كبسة", "كبسة دجاج", "chicken kabsa", "kabsa"],
    sourceName: "Peer-reviewed Saudi traditional dishes nutrition study",
    sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12641437/",
    sourceVerifiedAt: "2026-03-15",
    sourceConfidence: "high",
    isVerified: true,
    isFeatured: true,
    searchBoost: 30,
    notes: "قيمة مرجعية معيارية للطبق وقد تختلف حسب الوصفة المنزلية وحجم الحصة.",
  }),
  createFood({
    id: "official-saudi-meat-kabsa",
    name: "كبسة لحم",
    displayName: "كبسة لحم",
    cat: "dishes",
    sourceType: "official-dish",
    cuisine: "saudi",
    cal: 186,
    protein: 10.8,
    carb: 16.2,
    fat: 8.9,
    fiber: 1,
    unit: "g",
    defaultServing: { labelAr: "صحن متوسط", labelEn: "Medium plate", grams: 250 },
    quickAmounts: [150, 250, 350, 450],
    portionOptions: [
      { label: "صحن صغير", amount: 150 },
      { label: "صحن متوسط", amount: 250 },
      { label: "صحن كبير", amount: 350 },
    ],
    aliases: ["كبسه لحم", "كبسة لحم", "meat kabsa"],
    sourceName: "Peer-reviewed Saudi traditional dishes nutrition study",
    sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12641437/",
    sourceVerifiedAt: "2026-03-15",
    sourceConfidence: "high",
    isVerified: true,
    searchBoost: 26,
    notes: "قيمة مرجعية معيارية للطبق وقد تختلف حسب الوصفة المنزلية وحجم الحصة.",
  }),
  createFood({
    id: "official-saudi-chicken-mandi",
    name: "مندي دجاج",
    displayName: "مندي دجاج",
    cat: "dishes",
    sourceType: "official-dish",
    cuisine: "saudi",
    cal: 165,
    protein: 11.5,
    carb: 18.7,
    fat: 4.8,
    fiber: 0.9,
    unit: "g",
    defaultServing: { labelAr: "صحن متوسط", labelEn: "Medium plate", grams: 250 },
    quickAmounts: [150, 250, 350, 450],
    portionOptions: [
      { label: "صحن صغير", amount: 150 },
      { label: "صحن متوسط", amount: 250 },
      { label: "صحن كبير", amount: 350 },
    ],
    aliases: ["مندي", "مندي دجاج", "chicken mandi"],
    sourceName: "Peer-reviewed Saudi traditional dishes nutrition study",
    sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12641437/",
    sourceVerifiedAt: "2026-03-15",
    sourceConfidence: "high",
    isVerified: true,
    searchBoost: 24,
    notes: "قيمة مرجعية معيارية للطبق وقد تختلف حسب الوصفة المنزلية وحجم الحصة.",
  }),
  createFood({
    id: "official-saudi-saleeg",
    name: "سليق",
    displayName: "سليق",
    cat: "dishes",
    sourceType: "official-dish",
    cuisine: "saudi",
    cal: 129,
    protein: 6.1,
    carb: 16.1,
    fat: 4.4,
    fiber: 0.3,
    unit: "g",
    defaultServing: { labelAr: "صحن متوسط", labelEn: "Medium plate", grams: 250 },
    quickAmounts: [150, 250, 350, 450],
    aliases: ["سليق دجاج", "saleeg"],
    sourceName: "Peer-reviewed Saudi traditional dishes nutrition study",
    sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12641437/",
    sourceVerifiedAt: "2026-03-15",
    sourceConfidence: "high",
    isVerified: true,
    searchBoost: 18,
    notes: "قيمة مرجعية معيارية للطبق وقد تختلف حسب الوصفة المنزلية وحجم الحصة.",
  }),
  createFood({
    id: "official-saudi-jareesh",
    name: "جريش",
    displayName: "جريش",
    cat: "dishes",
    sourceType: "official-dish",
    cuisine: "saudi",
    cal: 117,
    protein: 4.7,
    carb: 16.8,
    fat: 3.4,
    fiber: 1.4,
    unit: "g",
    defaultServing: { labelAr: "صحن متوسط", labelEn: "Medium plate", grams: 250 },
    quickAmounts: [150, 250, 350, 450],
    aliases: ["جريش", "jareesh"],
    sourceName: "Peer-reviewed Saudi traditional dishes nutrition study",
    sourceUrl: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12641437/",
    sourceVerifiedAt: "2026-03-15",
    sourceConfidence: "high",
    isVerified: true,
    searchBoost: 18,
    notes: "قيمة مرجعية معيارية للطبق وقد تختلف حسب الوصفة المنزلية وحجم الحصة.",
  }),
];

export const foods: FoodItem[] = [...officialDishFoods, ...genericFoods];

function normalizeArabic(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[ًٌٍَُِّْ]/g, "")
    .replace(/[^\u0600-\u06FFa-z0-9\s-]/gi, " ")
    .replace(/\s+/g, " ");
}

function tokenize(text: string) {
  return normalizeArabic(text).split(" ").filter(Boolean);
}

function getCategoryName(categoryId: string) {
  return categories.find((cat) => cat.id === categoryId)?.nameAr ?? categoryId;
}

function buildSearchableText(food: FoodItem) {
  return normalizeArabic(
    [
      food.name,
      food.brand ?? "",
      food.displayName,
      food.id,
      food.cat,
      getCategoryName(food.cat),
      food.sourceType,
      food.cuisine ?? "",
      food.sourceName ?? "",
      ...(food.aliases ?? []),
    ].join(" ")
  );
}

function scoreFood(food: FoodItem, query: string) {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) {
    return (
      (food.isFeatured ? 20 : 0) +
      (food.isVerified ? 12 : 0) +
      (food.searchBoost ?? 0)
    );
  }

  const searchText = buildSearchableText(food);
  const normalizedName = normalizeArabic(food.name);
  const normalizedDisplay = normalizeArabic(food.displayName);
  const tokens = tokenize(query);

  let score = 0;

  if (normalizedDisplay === normalizedQuery) score += 300;
  if (normalizedName === normalizedQuery) score += 280;

  if (normalizedDisplay.startsWith(normalizedQuery)) score += 180;
  if (normalizedName.startsWith(normalizedQuery)) score += 160;

  if (normalizedDisplay.includes(normalizedQuery)) score += 120;
  if (normalizedName.includes(normalizedQuery)) score += 110;
  if (searchText.includes(normalizedQuery)) score += 70;

  const aliasMatch = (food.aliases ?? []).some(
    (alias) => normalizeArabic(alias) === normalizedQuery
  );
  if (aliasMatch) score += 140;

  const allTokensMatch = tokens.every((token) => searchText.includes(token));
  if (allTokensMatch) score += 40;

  for (const token of tokens) {
    if (normalizedDisplay.startsWith(token)) score += 20;
    else if (normalizedName.startsWith(token)) score += 18;
    else if (normalizedDisplay.includes(token)) score += 14;
    else if (normalizedName.includes(token)) score += 12;
    else if (searchText.includes(token)) score += 6;
  }

  if (food.isVerified) score += 14;
  if (food.isFeatured) score += 10;
  score += food.searchBoost ?? 0;

  return score;
}

export function getFoodById(id: string) {
  return foods.find((food) => food.id === id) ?? null;
}

export function getFoodsByCategory(category: FoodCategory) {
  if (category === "all") return foods;
  return foods.filter((food) => food.cat === category);
}

export function getVerifiedFoods() {
  return foods.filter((food) => food.isVerified);
}

export function searchFoods(
  query: string,
  activeCategory: FoodCategory
): FoodItem[] {
  const normalizedQuery = normalizeArabic(query);

  const filtered = foods.filter((food) => {
    const matchesCategory =
      activeCategory === "all" || food.cat === activeCategory;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchText = buildSearchableText(food);
    const tokens = tokenize(query);

    return tokens.every((token) => searchText.includes(token));
  });

  return filtered
    .map((food) => ({
      food,
      score: scoreFood(food, query),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if ((b.food.isVerified ? 1 : 0) !== (a.food.isVerified ? 1 : 0)) {
        return (b.food.isVerified ? 1 : 0) - (a.food.isVerified ? 1 : 0);
      }
      return a.food.displayName.localeCompare(b.food.displayName, "ar");
    })
    .map((item) => item.food)
    .slice(0, 60);
}
