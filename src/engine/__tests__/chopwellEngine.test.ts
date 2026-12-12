import { describe, expect, it } from 'vitest';
import { INITIAL_ACHIEVEMENTS, buildDailyMissionsForDate } from '../../data/gamificationConfig';
import { NIGERIAN_FOODS } from '../../data/nigerianFoods';
import {
  XP_VALUES,
  awardCappedXP,
  computeLevelFromXP,
  evaluateAchievements,
  evaluateDailyMissions,
  updateStreakValue,
} from '../gamification/gamificationEngine';
import {
  buildNutritionGoal,
  calculateBMI,
  calculateFoodPortionNutrients,
  calculateMifflinStJeorBMR,
  calculateTDEE,
} from '../nutrition';
import { searchFoods } from '../../utils/search';

describe('Chopwell Nutrition Engine', () => {
  it('calculates Mifflin-St Jeor BMR and TDEE accurately', () => {
    const bmr = calculateMifflinStJeorBMR(70, 175, 25, 'male');
    // 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
    expect(bmr).toBe(1674);
    expect(calculateTDEE(bmr, 'moderately_active')).toBe(Math.round(1674 * 1.55));
  });

  it('disables calorie prescriptions for minors (<18) and pregnant/breastfeeding users', () => {
    const minorGoal = buildNutritionGoal({
      age: 16,
      sex: 'female',
      weightKg: 58,
      heightCm: 162,
      activityLevel: 'lightly_active',
      primaryGoal: 'lose_weight',
      isPregnantOrBreastfeeding: false,
      hasMedicalConditionFlag: false,
      calorieTargetsEnabled: true,
    });
    expect(minorGoal.isSafetyProtected).toBe(true);
    expect(minorGoal.dailyCalorieTarget).toBeUndefined();
    expect(minorGoal.calorieTargetsEnabled).toBe(false);

    const pregnantGoal = buildNutritionGoal({
      age: 28,
      sex: 'female',
      weightKg: 66,
      heightCm: 165,
      activityLevel: 'lightly_active',
      primaryGoal: 'lose_weight',
      isPregnantOrBreastfeeding: true,
      hasMedicalConditionFlag: false,
      calorieTargetsEnabled: true,
    });
    expect(pregnantGoal.isSafetyProtected).toBe(true);
    expect(pregnantGoal.dailyCalorieTarget).toBeUndefined();
  });

  it('prevents weight-loss targets for underweight BMI', () => {
    expect(calculateBMI(46, 170)).toBeLessThan(18.5);
    const goal = buildNutritionGoal({
      age: 24,
      sex: 'female',
      weightKg: 46,
      heightCm: 170,
      activityLevel: 'lightly_active',
      primaryGoal: 'lose_weight',
      isPregnantOrBreastfeeding: false,
      hasMedicalConditionFlag: false,
      calorieTargetsEnabled: true,
    });
    expect(goal.isSafetyProtected).toBe(true);
    expect(goal.dailyCalorieTarget).toBeUndefined();
  });

  it('computes food portion nutrients and oil preparation differences', () => {
    const jollof = NIGERIAN_FOODS.find((f) => f.id === 'jollof-rice')!;
    const normal = calculateFoodPortionNutrients(jollof, 'jr-plate', 1, 'Normal oil');
    const light = calculateFoodPortionNutrients(jollof, 'jr-plate', 1, 'Light oil');
    const heavy = calculateFoodPortionNutrients(jollof, 'jr-plate', 1, 'Heavy oil');

    expect(normal.grams).toBe(340);
    expect(light.calories).toBeLessThan(normal.calories);
    expect(heavy.calories).toBeGreaterThan(normal.calories);
  });

  it('matches Nigerian local food aliases in search', () => {
    expect(searchFoods(NIGERIAN_FOODS, 'dodo')[0].id).toBe('dodo');
    expect(searchFoods(NIGERIAN_FOODS, 'ofe onugbu')[0].id).toBe('ofe-onugbu');
    expect(searchFoods(NIGERIAN_FOODS, 'bean cake')[0].id).toBe('akara');
  });
});

describe('Chopwell Gamification Engine', () => {
  it('enforces daily XP caps so users cannot farm unlimited XP', () => {
    let xpState = {
      id: 'singleton',
      totalXP: 0,
      levelIndex: 1,
      levelTitle: 'Beginner',
      dailyActionCounts: {},
    };

    for (let i = 0; i < 6; i++) {
      const res = awardCappedXP(
        xpState,
        '2026-12-07',
        'log_meal',
        XP_VALUES.LOG_MEAL,
        XP_VALUES.LOG_MEAL_DAILY_CAP
      );
      xpState = res.updatedXP;
    }

    expect(xpState.totalXP).toBe(XP_VALUES.LOG_MEAL * XP_VALUES.LOG_MEAL_DAILY_CAP);
  });

  it('computes levels and consecutive streaks cleanly', () => {
    expect(computeLevelFromXP(0).levelTitle).toBe('Beginner');
    expect(computeLevelFromXP(150).levelTitle).toBe('Food Explorer');
    expect(computeLevelFromXP(1200).levelTitle).toBe('Chopwell Champion');

    const day1 = updateStreakValue(0, undefined, '2026-12-05');
    expect(day1.streak).toBe(1);
    const day2 = updateStreakValue(day1.streak, day1.lastDate, '2026-12-06');
    expect(day2.streak).toBe(2);
    // Same day does not double-increment
    const sameDay = updateStreakValue(day2.streak, day2.lastDate, '2026-12-06');
    expect(sameDay.streak).toBe(2);
    // Missed day resets gently to 1 without negative values
    const missed = updateStreakValue(day2.streak, day2.lastDate, '2026-12-09');
    expect(missed.streak).toBe(1);
  });

  it('evaluates daily missions and unlocks achievements accurately', () => {
    const missions = buildDailyMissionsForDate('2026-12-07');
    const logs = [
      {
        id: '1',
        date: '2026-12-07',
        mealType: 'Breakfast' as const,
        foodId: 'akara',
        foodName: 'Akara',
        category: 'Proteins' as const,
        preparation: 'Fried' as const,
        portionId: 'ak-three',
        portionLabel: '3 Balls',
        quantity: 1,
        grams: 135,
        calories: 362,
        protein: 13.2,
        carbs: 33.1,
        fat: 19.7,
        confidence: 'Source-based' as const,
        loggedAt: '2026-12-07T08:00:00Z',
      },
    ];

    const mRes = evaluateDailyMissions({
      missions,
      todayFoodLogs: logs,
      todayWaterLogs: [],
      todayLessonsCompleted: 0,
    });
    expect(mRes.updatedMissions.find((m) => m.type === 'log_breakfast')?.completed).toBe(true);
    expect(mRes.xpToAward).toBe(25);

    const aRes = evaluateAchievements({
      achievements: INITIAL_ACHIEVEMENTS,
      allFoodLogs: logs,
      allWaterLogs: [],
      lessonProgress: [],
      streak: { id: 'singleton', mealLoggingStreak: 1, learningStreak: 0, waterStreak: 0 },
      nowIso: '2026-12-07T08:00:00Z',
    });
    expect(aRes.newlyUnlocked.some((a) => a.id === 'first-meal')).toBe(true);
  });
});
