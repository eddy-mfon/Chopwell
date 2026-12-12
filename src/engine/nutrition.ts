import {
  ActivityLevel,
  CookingMethod,
  Food,
  FoodCategory,
  FoodLogEntry,
  MealType,
  NutritionGoal,
  PrimaryGoalType,
  SexOption,
  WaterEntry,
} from '../types/models';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
};

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function calculateMifflinStJeorBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: SexOption
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === 'male') return Math.round(base + 5);
  if (sex === 'female') return Math.round(base - 161);
  // Neutral midpoint when sex is not specified
  return Math.round(base - 78);
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2;
  return Math.round(bmr * multiplier);
}

export interface GoalCalculationInput {
  age: number;
  sex: SexOption;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  primaryGoal: PrimaryGoalType;
  targetWeightKg?: number;
  isPregnantOrBreastfeeding: boolean;
  hasMedicalConditionFlag: boolean;
  calorieTargetsEnabled: boolean;
  customWaterTargetMl?: number;
}

export function buildNutritionGoal(input: GoalCalculationInput): NutritionGoal {
  const bmi = calculateBMI(input.weightKg, input.heightCm);
  const isMinor = input.age < 18;
  const isUnderweight = bmi > 0 && bmi < 18.5;

  let isSafetyProtected = false;
  let safetyReason: string | undefined;

  if (isMinor) {
    isSafetyProtected = true;
    safetyReason =
      'Because you are under 18, Chopwell focuses on balanced food learning and gentle tracking rather than weight-loss or calorie-restriction targets.';
  } else if (input.isPregnantOrBreastfeeding) {
    isSafetyProtected = true;
    safetyReason =
      'During pregnancy or breastfeeding, nutrition needs are unique. Chopwell switches to general food tracking and recommends speaking with a doctor or registered dietitian.';
  } else if (isUnderweight && input.primaryGoal === 'lose_weight') {
    isSafetyProtected = true;
    safetyReason =
      'Your current measurements fall in a lower weight range, so weight-loss calorie targets are disabled for safety. Please consult a healthcare professional for tailored advice.';
  } else if (input.hasMedicalConditionFlag) {
    safetyReason =
      'Chopwell provides general educational estimates only and does not replace medical nutrition advice for health conditions.';
  }

  const waterTargetMl = input.customWaterTargetMl ?? 2250;

  // When safety-protected or user opted out of calorie targets
  if (isSafetyProtected || !input.calorieTargetsEnabled) {
    const refProtein = Math.max(45, Math.round(input.weightKg * 1.0));
    return {
      primaryGoal: isMinor || input.isPregnantOrBreastfeeding ? 'eat_healthier' : input.primaryGoal,
      targetWeightKg: undefined,
      calorieTargetsEnabled: false,
      dailyCalorieTarget: undefined,
      proteinTargetG: refProtein,
      carbsTargetG: 220,
      fatTargetG: 65,
      waterTargetMl,
      isSafetyProtected,
      safetyReason,
      isEstimateLabel: 'General educational reference — not a medical prescription',
    };
  }

  const bmr = calculateMifflinStJeorBMR(
    input.weightKg,
    input.heightCm,
    input.age,
    input.sex
  );
  const tdee = calculateTDEE(bmr, input.activityLevel);

  let adjustment = 0;
  if (input.primaryGoal === 'lose_weight') {
    adjustment = -350; // Conservative, non-aggressive deficit
  } else if (input.primaryGoal === 'gain_weight') {
    adjustment = 300;
  } else if (input.primaryGoal === 'build_muscle') {
    adjustment = 200;
  }

  const safeFloor = input.sex === 'male' ? 1600 : 1400;
  const dailyCalorieTarget = Math.max(safeFloor, Math.round(tdee + adjustment));

  const proteinFactor =
    input.primaryGoal === 'build_muscle'
      ? 1.5
      : input.primaryGoal === 'lose_weight'
        ? 1.3
        : 1.1;
  const proteinTargetG = Math.max(50, Math.round(input.weightKg * proteinFactor));
  const fatTargetG = Math.round((dailyCalorieTarget * 0.28) / 9);
  const carbsTargetG = Math.max(
    90,
    Math.round((dailyCalorieTarget - proteinTargetG * 4 - fatTargetG * 9) / 4)
  );

  return {
    primaryGoal: input.primaryGoal,
    targetWeightKg: input.targetWeightKg,
    calorieTargetsEnabled: true,
    dailyCalorieTarget,
    proteinTargetG,
    carbsTargetG,
    fatTargetG,
    waterTargetMl,
    isSafetyProtected: false,
    safetyReason,
    isEstimateLabel: 'Estimated via Mifflin-St Jeor — educational guide only',
  };
}

export function getPreparationAdjustments(
  defaultPrep: CookingMethod,
  selectedPrep: CookingMethod
): { fatMultiplier: number; calorieDeltaPer100g: number } {
  if (defaultPrep === selectedPrep) {
    return { fatMultiplier: 1, calorieDeltaPer100g: 0 };
  }
  if (selectedPrep === 'Light oil') {
    return { fatMultiplier: 0.72, calorieDeltaPer100g: 0 };
  }
  if (selectedPrep === 'Heavy oil') {
    return { fatMultiplier: 1.35, calorieDeltaPer100g: 0 };
  }
  if (selectedPrep === 'Fried' && defaultPrep !== 'Fried') {
    return { fatMultiplier: 1.45, calorieDeltaPer100g: 42 };
  }
  if (
    (selectedPrep === 'Boiled' || selectedPrep === 'Steamed' || selectedPrep === 'Grilled') &&
    defaultPrep === 'Fried'
  ) {
    return { fatMultiplier: 0.65, calorieDeltaPer100g: -35 };
  }
  return { fatMultiplier: 1, calorieDeltaPer100g: 0 };
}

export function calculateFoodPortionNutrients(
  food: Food,
  portionId: string,
  quantity: number,
  preparation: CookingMethod
): {
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre?: number;
  portionLabel: string;
} {
  const portion = food.portions.find((p) => p.id === portionId) ?? food.portions[0];
  const safeQty = Math.max(0.25, quantity);
  const grams = Math.round(portion.grams * safeQty);
  const scale = grams / 100;

  const { fatMultiplier, calorieDeltaPer100g } = getPreparationAdjustments(
    food.defaultPreparation,
    preparation
  );

  const baseFat = food.nutrientsPer100g.fat;
  const adjustedFatPer100g = baseFat * fatMultiplier;
  const fatDiffKcalPer100g = (adjustedFatPer100g - baseFat) * 9;

  const calories = Math.max(
    0,
    Math.round((food.nutrientsPer100g.calories + fatDiffKcalPer100g + calorieDeltaPer100g) * scale)
  );
  const protein = Number((food.nutrientsPer100g.protein * scale).toFixed(1));
  const carbs = Number((food.nutrientsPer100g.carbs * scale).toFixed(1));
  const fat = Number((adjustedFatPer100g * scale).toFixed(1));
  const fibre =
    food.nutrientsPer100g.fibre !== undefined
      ? Number((food.nutrientsPer100g.fibre * scale).toFixed(1))
      : undefined;

  return {
    grams,
    calories,
    protein,
    carbs,
    fat,
    fibre,
    portionLabel: portion.label,
  };
}

export interface DailyNutritionSummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFibre: number;
  totalWaterMl: number;
  mealTotals: Record<MealType, { calories: number; count: number }>;
  categoriesLogged: FoodCategory[];
}

export function summarizeDailyLog(
  entries: FoodLogEntry[],
  waterEntries: WaterEntry[]
): DailyNutritionSummary {
  const mealTotals: Record<MealType, { calories: number; count: number }> = {
    Breakfast: { calories: 0, count: 0 },
    Lunch: { calories: 0, count: 0 },
    Dinner: { calories: 0, count: 0 },
    Snacks: { calories: 0, count: 0 },
  };

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFibre = 0;
  const categorySet = new Set<FoodCategory>();

  for (const entry of entries) {
    totalCalories += entry.calories;
    totalProtein += entry.protein;
    totalCarbs += entry.carbs;
    totalFat += entry.fat;
    totalFibre += entry.fibre ?? 0;
    categorySet.add(entry.category);

    mealTotals[entry.mealType].calories += entry.calories;
    mealTotals[entry.mealType].count += 1;
  }

  const totalWaterMl = waterEntries.reduce((sum, w) => sum + w.amountMl, 0);

  return {
    totalCalories: Math.round(totalCalories),
    totalProtein: Number(totalProtein.toFixed(1)),
    totalCarbs: Number(totalCarbs.toFixed(1)),
    totalFat: Number(totalFat.toFixed(1)),
    totalFibre: Number(totalFibre.toFixed(1)),
    totalWaterMl,
    mealTotals,
    categoriesLogged: Array.from(categorySet),
  };
}
