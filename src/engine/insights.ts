import {
  FoodLogEntry,
  NutritionGoal,
  NutritionInsight,
  WaterEntry,
  WeightEntry,
} from '../types/models';
import { summarizeDailyLog } from './nutrition';

export function generateFoodBalanceInsights(params: {
  todayEntries: FoodLogEntry[];
  weekEntries: FoodLogEntry[];
  todayWater: WaterEntry[];
  goal: NutritionGoal;
}): NutritionInsight[] {
  const { todayEntries, weekEntries, todayWater, goal } = params;
  const insights: NutritionInsight[] = [];

  if (todayEntries.length === 0 && weekEntries.length === 0) {
    return [
      {
        id: 'empty-start',
        title: 'Ready when you are',
        message: 'Log your first Nigerian meal to unlock personalised food balance insights.',
        explanation:
          'Chopwell only creates insights from meals you actually log—never random generic alerts.',
        tone: 'info',
        category: 'consistency',
      },
    ];
  }

  const todaySummary = summarizeDailyLog(todayEntries, todayWater);

  // Protein insights (only if user has logged today)
  if (todayEntries.length > 0) {
    const proteinCount = todayEntries.filter(
      (e) => e.category === 'Proteins' || e.protein >= 10
    ).length;

    if (proteinCount >= 2 && todaySummary.totalProtein >= goal.proteinTargetG * 0.7) {
      insights.push({
        id: 'protein-strong',
        title: 'Strong protein variety today',
        message: `Your meals today included ${proteinCount} protein-rich foods (${todaySummary.totalProtein}g so far).`,
        explanation:
          'Spreading protein across breakfast, lunch, and dinner helps sustain fullness and muscle recovery.',
        tone: 'positive',
        category: 'protein',
      });
    } else if (todayEntries.length >= 2 && todaySummary.totalProtein < goal.proteinTargetG * 0.45) {
      insights.push({
        id: 'protein-nudge',
        title: 'Room for a protein boost',
        message: `Your protein intake (${todaySummary.totalProtein}g) is below your personal reference (${goal.proteinTargetG}g) today.`,
        explanation:
          'Adding eggs, beans, moi moi, fish, or groundnuts to your next meal is an affordable way to round out your plate.',
        tone: 'nudge',
        category: 'protein',
      });
    }

    // Vegetable presence today
    const hasVegetablesToday = todayEntries.some(
      (e) =>
        e.category === 'Vegetables' ||
        ['efo-riro', 'okra-soup', 'edikang-ikong', 'afang-soup', 'ewedu-soup', 'ofe-onugbu'].includes(
          e.foodId
        )
    );
    if (!hasVegetablesToday && todayEntries.length >= 2) {
      insights.push({
        id: 'veg-low',
        title: 'Very few vegetables logged today',
        message: 'You have not logged leafy greens, okra, or salad yet today.',
        explanation:
          'Even one serving spoon of steamed ugu, okra, garden egg, or coleslaw adds helpful fibre and micronutrients.',
        tone: 'nudge',
        category: 'vegetables',
      });
    } else if (hasVegetablesToday) {
      insights.push({
        id: 'veg-present',
        title: 'Greens on your plate',
        message: 'Nice work including vegetables or leafy soups in today’s meals.',
        explanation:
          'Nigerian leafy soups like efo riro, ewedu, edikang ikong, and okra contribute valuable fibre.',
        tone: 'positive',
        category: 'vegetables',
      });
    }
  }

  // Weekly fruit check (when user has logged >= 3 entries this week)
  if (weekEntries.length >= 3) {
    const hasFruitThisWeek = weekEntries.some((e) => e.category === 'Fruits');
    if (!hasFruitThisWeek) {
      insights.push({
        id: 'fruit-week-missing',
        title: 'No fruit logged this week',
        message: 'You have not logged any fresh fruit over the past 7 days.',
        explanation:
          'Seasonal fruits like sweet orange, banana, pawpaw, watermelon, or agbalumo make easy, budget-friendly vitamin boosts.',
        tone: 'nudge',
        category: 'fruit',
      });
    }
  }

  // Water consistency today
  if (todayWater.length > 0 && todaySummary.totalWaterMl >= goal.waterTargetMl * 0.75) {
    insights.push({
      id: 'water-good',
      title: 'Great hydration pace',
      message: `You have logged ${todaySummary.totalWaterMl} ml of water today.`,
      explanation: 'Steady hydration supports focus and energy in warm weather.',
      tone: 'positive',
      category: 'hydration',
    });
  }

  return insights.slice(0, 4);
}

export interface WeeklyReviewSummary {
  daysLogged: number;
  avgDailyCalories: number;
  avgDailyProtein: number;
  uniqueFoodCount: number;
  waterDaysCount: number;
  weightDeltaKg?: number;
  positiveHabits: string[];
  areasForImprovement: string[];
}

export function buildWeeklyReview(params: {
  weekDates: string[];
  weekFoodEntries: FoodLogEntry[];
  weekWaterEntries: WaterEntry[];
  weightHistory: WeightEntry[];
  goal: NutritionGoal;
}): WeeklyReviewSummary {
  const { weekDates, weekFoodEntries, weekWaterEntries, weightHistory, goal } = params;

  const activeFoodDays = new Set(weekFoodEntries.map((e) => e.date));
  const daysLogged = activeFoodDays.size;

  const totalCalories = weekFoodEntries.reduce((s, e) => s + e.calories, 0);
  const totalProtein = weekFoodEntries.reduce((s, e) => s + e.protein, 0);
  const avgDailyCalories = daysLogged > 0 ? Math.round(totalCalories / daysLogged) : 0;
  const avgDailyProtein = daysLogged > 0 ? Number((totalProtein / daysLogged).toFixed(1)) : 0;

  const uniqueFoodCount = new Set(weekFoodEntries.map((e) => e.foodId)).size;
  const waterDaysCount = new Set(weekWaterEntries.map((w) => w.date)).size;

  let weightDeltaKg: number | undefined;
  const sortedWeights = [...weightHistory].sort((a, b) => a.date.localeCompare(b.date));
  const weekWeights = sortedWeights.filter((w) => weekDates.includes(w.date));
  if (weekWeights.length >= 2) {
    weightDeltaKg = Number(
      (weekWeights[weekWeights.length - 1].weightKg - weekWeights[0].weightKg).toFixed(1)
    );
  }

  const positiveHabits: string[] = [];
  const areasForImprovement: string[] = [];

  if (daysLogged >= 4) {
    positiveHabits.push(`Logged meals consistently on ${daysLogged} of the last 7 days.`);
  } else if (daysLogged > 0) {
    areasForImprovement.push('Try logging at least one quick meal on 4+ days to spot clearer patterns.');
  }

  if (uniqueFoodCount >= 6) {
    positiveHabits.push(`Enjoyed ${uniqueFoodCount} different Nigerian foods for strong dietary variety.`);
  } else if (daysLogged > 0) {
    areasForImprovement.push('Mixing in different soups, proteins, or fruits can widen your micronutrient intake.');
  }

  if (waterDaysCount >= 4) {
    positiveHabits.push(`Tracked hydration on ${waterDaysCount} days this week.`);
  } else {
    areasForImprovement.push('Keep a sachet or bottle nearby to log water regularly.');
  }

  if (daysLogged > 0 && avgDailyProtein >= goal.proteinTargetG * 0.85) {
    positiveHabits.push(`Averaged ${avgDailyProtein}g protein on logged days.`);
  } else if (daysLogged > 0) {
    areasForImprovement.push('Consider adding beans, eggs, fish, or moi moi to raise daily protein.');
  }

  return {
    daysLogged,
    avgDailyCalories,
    avgDailyProtein,
    uniqueFoodCount,
    waterDaysCount,
    weightDeltaKg,
    positiveHabits,
    areasForImprovement,
  };
}
