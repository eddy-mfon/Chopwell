import {
  INITIAL_ACHIEVEMENTS,
  buildDailyMissionsForDate,
  buildWeeklyChallengesForWeek,
} from '../data/gamificationConfig';
import { NIGERIAN_FOODS } from '../data/nigerianFoods';
import {
  Achievement,
  AnalyticsEvent,
  CompositeMeal,
  ConsentRecord,
  DailyMission,
  FeedbackItem,
  Food,
  FoodLogEntry,
  LessonProgress,
  Reminder,
  UserProfile,
  UserStreak,
  UserXP,
  WaterEntry,
  WeeklyChallenge,
  WeightEntry,
} from '../types/models';
import { getLagosDateString, getLagosWeekKey } from '../utils/date';
import { db } from './db';

export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'rem-breakfast', label: 'Breakfast check-in', time: '09:00', enabled: false, type: 'meal' },
  { id: 'rem-water', label: 'Afternoon hydration', time: '14:00', enabled: false, type: 'water' },
  { id: 'rem-lesson', label: 'Evening nutrition lesson', time: '19:30', enabled: false, type: 'lesson' },
];

export const chopwellRepository = {
  async ensureSeeded(): Promise<void> {
    const existingFoods = await db.foods.toArray();
    const existingMap = new Map(existingFoods.map((f) => [f.id, f]));

    const toPut: Food[] = [];
    for (const food of NIGERIAN_FOODS) {
      const prev = existingMap.get(food.id);
      if (!prev) {
        toPut.push(food);
      } else {
        toPut.push({ ...food, isFavourite: prev.isFavourite ?? false });
      }
    }
    if (toPut.length > 0) {
      await db.foods.bulkPut(toPut);
    }

    const achCount = await db.achievements.count();
    if (achCount === 0) {
      await db.achievements.bulkPut(INITIAL_ACHIEVEMENTS);
    }

    const xp = await db.userXP.get('singleton');
    if (!xp) {
      await db.userXP.put({
        id: 'singleton',
        totalXP: 0,
        levelIndex: 1,
        levelTitle: 'Beginner',
        dailyActionCounts: {},
      });
    }

    const streak = await db.userStreak.get('singleton');
    if (!streak) {
      await db.userStreak.put({
        id: 'singleton',
        mealLoggingStreak: 0,
        learningStreak: 0,
        waterStreak: 0,
      });
    }

    const remCount = await db.reminders.count();
    if (remCount === 0) {
      await db.reminders.bulkPut(DEFAULT_REMINDERS);
    }
  },

  async loadAllState() {
    await this.ensureSeeded();
    const today = getLagosDateString();
    const weekKey = getLagosWeekKey(today);

    let dailyMissions = await db.dailyMissions.where('date').equals(today).toArray();
    if (dailyMissions.length === 0) {
      dailyMissions = buildDailyMissionsForDate(today);
      await db.dailyMissions.bulkPut(dailyMissions);
    }

    let weeklyChallenges = await db.weeklyChallenges.where('weekKey').equals(weekKey).toArray();
    if (weeklyChallenges.length === 0) {
      weeklyChallenges = buildWeeklyChallengesForWeek(weekKey);
      await db.weeklyChallenges.bulkPut(weeklyChallenges);
    }

    const [
      profile,
      consent,
      foods,
      foodLogs,
      compositeMeals,
      waterLogs,
      weightLogs,
      lessonProgress,
      achievements,
      userXP,
      userStreak,
      reminders,
      feedbackItems,
      analyticsEvents,
    ] = await Promise.all([
      db.userProfiles.get('singleton'),
      db.consentRecords.get('singleton'),
      db.foods.toArray(),
      db.foodLogs.toArray(),
      db.compositeMeals.toArray(),
      db.waterLogs.toArray(),
      db.weightLogs.toArray(),
      db.lessonProgress.toArray(),
      db.achievements.toArray(),
      db.userXP.get('singleton'),
      db.userStreak.get('singleton'),
      db.reminders.toArray(),
      db.feedbackItems.toArray(),
      db.analyticsEvents.toArray(),
    ]);

    return {
      profile: profile ?? null,
      consent: consent ?? null,
      foods,
      foodLogs,
      compositeMeals,
      waterLogs,
      weightLogs,
      lessonProgress,
      dailyMissions,
      weeklyChallenges,
      achievements,
      userXP: userXP!,
      userStreak: userStreak!,
      reminders,
      feedbackItems,
      analyticsEvents,
    };
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    await db.userProfiles.put(profile);
  },

  async saveConsent(consent: ConsentRecord): Promise<void> {
    await db.consentRecords.put(consent);
  },

  async saveFood(food: Food): Promise<void> {
    await db.foods.put(food);
  },

  async addFoodLog(entry: FoodLogEntry): Promise<void> {
    await db.foodLogs.put(entry);
  },

  async addFoodLogs(entries: FoodLogEntry[]): Promise<void> {
    await db.foodLogs.bulkPut(entries);
  },

  async deleteFoodLog(id: string): Promise<void> {
    await db.foodLogs.delete(id);
  },

  async saveCompositeMeal(meal: CompositeMeal): Promise<void> {
    await db.compositeMeals.put(meal);
  },

  async deleteCompositeMeal(id: string): Promise<void> {
    await db.compositeMeals.delete(id);
  },

  async addWaterLog(entry: WaterEntry): Promise<void> {
    await db.waterLogs.put(entry);
  },

  async deleteWaterLog(id: string): Promise<void> {
    await db.waterLogs.delete(id);
  },

  async addWeightLog(entry: WeightEntry): Promise<void> {
    await db.weightLogs.put(entry);
  },

  async saveLessonProgress(progress: LessonProgress): Promise<void> {
    await db.lessonProgress.put(progress);
  },

  async saveGamificationState(params: {
    userXP: UserXP;
    userStreak: UserStreak;
    achievements: Achievement[];
    dailyMissions: DailyMission[];
    weeklyChallenges: WeeklyChallenge[];
  }): Promise<void> {
    await db.transaction(
      'rw',
      [db.userXP, db.userStreak, db.achievements, db.dailyMissions, db.weeklyChallenges],
      async () => {
        await db.userXP.put(params.userXP);
        await db.userStreak.put(params.userStreak);
        await db.achievements.bulkPut(params.achievements);
        await db.dailyMissions.bulkPut(params.dailyMissions);
        await db.weeklyChallenges.bulkPut(params.weeklyChallenges);
      }
    );
  },

  async saveReminders(reminders: Reminder[]): Promise<void> {
    await db.reminders.bulkPut(reminders);
  },

  async addFeedback(item: FeedbackItem): Promise<void> {
    await db.feedbackItems.put(item);
  },

  async trackAnalytics(event: AnalyticsEvent): Promise<void> {
    await db.analyticsEvents.put(event);
  },

  async exportAllUserData(): Promise<string> {
    const data = await this.loadAllState();
    const { foods, ...rest } = data;
    const customFoods = foods.filter((f) => f.isCustom);
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'Chopwell',
        customFoods,
        ...rest,
      },
      null,
      2
    );
  },

  async deleteAllLocalData(): Promise<void> {
    await db.transaction(
      'rw',
      [
        db.userProfiles,
        db.foods,
        db.foodLogs,
        db.compositeMeals,
        db.waterLogs,
        db.weightLogs,
        db.lessonProgress,
        db.dailyMissions,
        db.weeklyChallenges,
        db.achievements,
        db.userXP,
        db.userStreak,
        db.reminders,
        db.consentRecords,
        db.feedbackItems,
        db.analyticsEvents,
      ],
      async () => {
        await Promise.all([
          db.userProfiles.clear(),
          db.foods.clear(),
          db.foodLogs.clear(),
          db.compositeMeals.clear(),
          db.waterLogs.clear(),
          db.weightLogs.clear(),
          db.lessonProgress.clear(),
          db.dailyMissions.clear(),
          db.weeklyChallenges.clear(),
          db.achievements.clear(),
          db.userXP.clear(),
          db.userStreak.clear(),
          db.reminders.clear(),
          db.consentRecords.clear(),
          db.feedbackItems.clear(),
          db.analyticsEvents.clear(),
        ]);
      }
    );
    await this.ensureSeeded();
  },
};
