import Dexie, { Table } from 'dexie';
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

export class ChopwellDB extends Dexie {
  userProfiles!: Table<UserProfile, string>;
  foods!: Table<Food, string>;
  foodLogs!: Table<FoodLogEntry, string>;
  compositeMeals!: Table<CompositeMeal, string>;
  waterLogs!: Table<WaterEntry, string>;
  weightLogs!: Table<WeightEntry, string>;
  lessonProgress!: Table<LessonProgress, string>;
  dailyMissions!: Table<DailyMission, string>;
  weeklyChallenges!: Table<WeeklyChallenge, string>;
  achievements!: Table<Achievement, string>;
  userXP!: Table<UserXP, string>;
  userStreak!: Table<UserStreak, string>;
  reminders!: Table<Reminder, string>;
  consentRecords!: Table<ConsentRecord, string>;
  feedbackItems!: Table<FeedbackItem, string>;
  analyticsEvents!: Table<AnalyticsEvent, string>;

  constructor() {
    super('chopwell_db_v1');
    this.version(1).stores({
      userProfiles: 'id',
      foods: 'id, name, category, isCustom, isFavourite',
      foodLogs: 'id, date, mealType, foodId, loggedAt',
      compositeMeals: 'id, name, isFavourite',
      waterLogs: 'id, date, loggedAt',
      weightLogs: 'id, date, loggedAt',
      lessonProgress: 'lessonId, completed, completedAt',
      dailyMissions: 'id, date, type',
      weeklyChallenges: 'id, weekKey, type',
      achievements: 'id, unlocked',
      userXP: 'id',
      userStreak: 'id',
      reminders: 'id, type',
      consentRecords: 'id',
      feedbackItems: 'id, type, createdAt',
      analyticsEvents: 'id, eventType, timestamp',
    });
  }
}

export const db = new ChopwellDB();
