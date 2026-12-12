import { LEVELS, XP_VALUES } from '../../data/gamificationConfig';
import {
  Achievement,
  DailyMission,
  FoodLogEntry,
  LessonProgress,
  UserStreak,
  UserXP,
  WaterEntry,
  WeeklyChallenge,
} from '../../types/models';
import { isConsecutiveDay } from '../../utils/date';

export function computeLevelFromXP(totalXP: number): {
  levelIndex: number;
  levelTitle: string;
  currentLevelMinXP: number;
  nextLevelMinXP: number | null;
  progressPercent: number;
} {
  let current: (typeof LEVELS)[number] = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1] ?? null;

  for (let i = 0; i < LEVELS.length; i++) {
    if (totalXP >= LEVELS[i].minXP) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      levelIndex: current.index,
      levelTitle: current.title,
      currentLevelMinXP: current.minXP,
      nextLevelMinXP: null,
      progressPercent: 100,
    };
  }

  const span = next.minXP - current.minXP;
  const gained = totalXP - current.minXP;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    levelIndex: current.index,
    levelTitle: current.title,
    currentLevelMinXP: current.minXP,
    nextLevelMinXP: next.minXP,
    progressPercent,
  };
}

export function awardCappedXP(
  userXP: UserXP,
  date: string,
  actionKey: string,
  xpAmount: number,
  dailyCap?: number
): { updatedXP: UserXP; awardedAmount: number } {
  const dayCounts = { ...(userXP.dailyActionCounts[date] ?? {}) };
  const currentCount = dayCounts[actionKey] ?? 0;

  if (dailyCap !== undefined && currentCount >= dailyCap) {
    return { updatedXP: userXP, awardedAmount: 0 };
  }

  dayCounts[actionKey] = currentCount + 1;
  const newTotal = userXP.totalXP + xpAmount;
  const levelInfo = computeLevelFromXP(newTotal);

  return {
    awardedAmount: xpAmount,
    updatedXP: {
      ...userXP,
      totalXP: newTotal,
      levelIndex: levelInfo.levelIndex,
      levelTitle: levelInfo.levelTitle,
      dailyActionCounts: {
        ...userXP.dailyActionCounts,
        [date]: dayCounts,
      },
    },
  };
}

export function updateStreakValue(
  currentStreak: number,
  lastActiveDate: string | undefined,
  activeDate: string
): { streak: number; lastDate: string } {
  if (lastActiveDate === activeDate) {
    return { streak: Math.max(1, currentStreak), lastDate: activeDate };
  }
  if (isConsecutiveDay(lastActiveDate, activeDate)) {
    return { streak: currentStreak + 1, lastDate: activeDate };
  }
  // Gentle reset to 1 without punitive messages
  return { streak: 1, lastDate: activeDate };
}

export function evaluateAchievements(params: {
  achievements: Achievement[];
  allFoodLogs: FoodLogEntry[];
  allWaterLogs: WaterEntry[];
  lessonProgress: LessonProgress[];
  streak: UserStreak;
  nowIso: string;
}): {
  updatedAchievements: Achievement[];
  newlyUnlocked: Achievement[];
  xpToAward: number;
} {
  const { achievements, allFoodLogs, allWaterLogs, lessonProgress, streak, nowIso } = params;

  const uniqueFoodIds = new Set(allFoodLogs.map((f) => f.foodId)).size;
  const completedLessons = lessonProgress.filter((l) => l.completed).length;

  const conditions: Record<string, boolean> = {
    'first-meal': allFoodLogs.length >= 1,
    'food-explorer': uniqueFoodIds >= 5,
    'hydration-starter': allWaterLogs.length >= 1,
    'three-day-streak': streak.mealLoggingStreak >= 3,
    'seven-day-streak': streak.mealLoggingStreak >= 7,
    'nigerian-food-expert': uniqueFoodIds >= 15,
    'nutrition-learner': completedLessons >= 3,
    'consistency-champion': completedLessons >= 10,
  };

  const newlyUnlocked: Achievement[] = [];
  let xpToAward = 0;

  const updatedAchievements = achievements.map((ach) => {
    if (!ach.unlocked && conditions[ach.id]) {
      const unlockedAch: Achievement = {
        ...ach,
        unlocked: true,
        unlockedAt: nowIso,
      };
      newlyUnlocked.push(unlockedAch);
      xpToAward += ach.xpReward;
      return unlockedAch;
    }
    return ach;
  });

  return { updatedAchievements, newlyUnlocked, xpToAward };
}

export function evaluateDailyMissions(params: {
  missions: DailyMission[];
  todayFoodLogs: FoodLogEntry[];
  todayWaterLogs: WaterEntry[];
  todayLessonsCompleted: number;
}): { updatedMissions: DailyMission[]; xpToAward: number; newlyCompleted: DailyMission[] } {
  const { missions, todayFoodLogs, todayWaterLogs, todayLessonsCompleted } = params;
  let xpToAward = 0;
  const newlyCompleted: DailyMission[] = [];

  const hasBreakfast = todayFoodLogs.some((f) => f.mealType === 'Breakfast') ? 1 : 0;
  const hasFruit = todayFoodLogs.some((f) => f.category === 'Fruits') ? 1 : 0;
  const waterCount = todayWaterLogs.length;

  const updatedMissions = missions.map((m) => {
    let current = m.currentCount;
    if (m.type === 'log_breakfast') current = hasBreakfast;
    if (m.type === 'track_water') current = waterCount;
    if (m.type === 'complete_lesson') current = todayLessonsCompleted;
    if (m.type === 'log_fruit') current = hasFruit;
    if (m.type === 'discover_food') current = new Set(todayFoodLogs.map((f) => f.foodId)).size;

    const clamped = Math.min(m.targetCount, current);
    const completed = clamped >= m.targetCount;
    const justCompleted = completed && !m.xpClaimed;

    if (justCompleted) {
      xpToAward += m.xpReward;
    }

    const updated: DailyMission = {
      ...m,
      currentCount: clamped,
      completed,
      xpClaimed: completed ? true : m.xpClaimed,
    };

    if (justCompleted) {
      newlyCompleted.push(updated);
    }

    return updated;
  });

  return { updatedMissions, xpToAward, newlyCompleted };
}

export function evaluateWeeklyChallenges(params: {
  challenges: WeeklyChallenge[];
  weekFoodLogs: FoodLogEntry[];
  weekWaterLogs: WaterEntry[];
  totalCompletedLessons: number;
}): { updatedChallenges: WeeklyChallenge[]; xpToAward: number } {
  const { challenges, weekFoodLogs, weekWaterLogs, totalCompletedLessons } = params;
  let xpToAward = 0;

  const logDays = new Set(weekFoodLogs.map((f) => f.date)).size;
  const uniqueFoods = new Set(weekFoodLogs.map((f) => f.foodId)).size;
  const waterDays = new Set(weekWaterLogs.map((w) => w.date)).size;

  const updatedChallenges = challenges.map((ch) => {
    let current = ch.currentCount;
    if (ch.type === 'log_days') current = logDays;
    if (ch.type === 'unique_foods') current = uniqueFoods;
    if (ch.type === 'lessons_count') current = totalCompletedLessons;
    if (ch.type === 'water_days') current = waterDays;

    const clamped = Math.min(ch.targetCount, current);
    const completed = clamped >= ch.targetCount;
    if (completed && !ch.xpClaimed) {
      xpToAward += ch.xpReward;
    }

    return {
      ...ch,
      currentCount: clamped,
      completed,
      xpClaimed: completed ? true : ch.xpClaimed,
    };
  });

  return { updatedChallenges, xpToAward };
}

export { XP_VALUES };
