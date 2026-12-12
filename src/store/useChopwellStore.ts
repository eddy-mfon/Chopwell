import { create } from 'zustand';
import { buildDailyMissionsForDate, buildWeeklyChallengesForWeek } from '../data/gamificationConfig';
import {
  XP_VALUES,
  awardCappedXP,
  evaluateAchievements,
  evaluateDailyMissions,
  evaluateWeeklyChallenges,
  updateStreakValue,
} from '../engine/gamification/gamificationEngine';
import { buildNutritionGoal } from '../engine/nutrition';
import { chopwellRepository } from '../repositories/chopwellRepository';
import {
  Achievement,
  AnalyticsEvent,
  CompositeMeal,
  ConsentRecord,
  CookingMethod,
  DailyMission,
  FeedbackItem,
  Food,
  FoodLogEntry,
  LessonProgress,
  MealType,
  Reminder,
  UserProfile,
  UserStreak,
  UserXP,
  WaterEntry,
  WeeklyChallenge,
  WeightEntry,
} from '../types/models';
import { getLagosDateString, getLagosWeekKey, getRecentLagosDates } from '../utils/date';

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export interface ToastMessage {
  id: string;
  message: string;
  subtext?: string;
  undoEntryIds?: string[];
  tone?: 'success' | 'celebration' | 'info';
}

interface ChopwellState {
  isHydrated: boolean;
  selectedDate: string;
  profile: UserProfile | null;
  consent: ConsentRecord | null;
  foods: Food[];
  foodLogs: FoodLogEntry[];
  compositeMeals: CompositeMeal[];
  waterLogs: WaterEntry[];
  weightLogs: WeightEntry[];
  lessonProgress: LessonProgress[];
  dailyMissions: DailyMission[];
  weeklyChallenges: WeeklyChallenge[];
  achievements: Achievement[];
  userXP: UserXP;
  userStreak: UserStreak;
  reminders: Reminder[];
  feedbackItems: FeedbackItem[];
  analyticsEvents: AnalyticsEvent[];
  toast: ToastMessage | null;

  hydrate: () => Promise<void>;
  setSelectedDate: (date: string) => Promise<void>;
  dismissToast: () => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;

  acceptConsent: () => Promise<void>;
  completeOnboarding: (profile: UserProfile) => Promise<void>;
  updateProfile: (partial: Partial<UserProfile>) => Promise<void>;
  toggleTheme: () => Promise<void>;

  logFoodEntry: (entry: Omit<FoodLogEntry, 'id' | 'loggedAt'>) => Promise<void>;
  logCompositeMeal: (meal: CompositeMeal, mealType: MealType, date?: string) => Promise<void>;
  updateFoodLogEntry: (entry: FoodLogEntry) => Promise<void>;
  deleteFoodLogEntry: (id: string) => Promise<void>;
  undoFoodLogs: (ids: string[]) => Promise<void>;

  toggleFavouriteFood: (foodId: string) => Promise<void>;
  createCustomFood: (
    input: Omit<Food, 'id' | 'isCustom' | 'createdAt' | 'confidence' | 'source'>
  ) => Promise<Food>;
  saveCompositeMeal: (meal: Omit<CompositeMeal, 'id' | 'createdAt'>) => Promise<CompositeMeal>;
  deleteCompositeMeal: (id: string) => Promise<void>;

  logWater: (containerLabel: string, amountMl: number, date?: string) => Promise<void>;
  deleteWaterEntry: (id: string) => Promise<void>;
  logWeight: (weightKg: number, note?: string, date?: string) => Promise<void>;

  completeLesson: (lessonId: string, score: number, totalQuestions: number, xpReward: number) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  submitFeedback: (type: FeedbackItem['type'], title: string, details: string) => Promise<void>;
  recordSearchEvent: (query: string, resultCount: number) => Promise<void>;

  exportDataJson: () => Promise<string>;
  resetAllData: () => Promise<void>;
}

export const useChopwellStore = create<ChopwellState>((set, get) => {
  const syncGamification = async (options: {
    actionDate: string;
    awardMealXP?: boolean;
    awardWaterXP?: boolean;
    lessonXP?: number;
    updateMealStreak?: boolean;
    updateWaterStreak?: boolean;
    updateLearningStreak?: boolean;
    toastPrefix?: string;
    undoIds?: string[];
  }) => {
    const state = get();
    const today = getLagosDateString();
    const weekKey = getLagosWeekKey(today);
    const weekDates = getRecentLagosDates(7, today);
    const nowIso = new Date().toISOString();

    let nextXP = { ...state.userXP };
    let totalAwarded = 0;

    if (options.awardMealXP) {
      const res = awardCappedXP(
        nextXP,
        options.actionDate,
        'log_meal',
        XP_VALUES.LOG_MEAL,
        XP_VALUES.LOG_MEAL_DAILY_CAP
      );
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    if (options.awardWaterXP) {
      const res = awardCappedXP(
        nextXP,
        options.actionDate,
        'log_water',
        XP_VALUES.LOG_WATER,
        XP_VALUES.LOG_WATER_DAILY_CAP
      );
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    if (options.lessonXP && options.lessonXP > 0) {
      const res = awardCappedXP(nextXP, today, `lesson_${nowIso}`, options.lessonXP);
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    let nextStreak = { ...state.userStreak };
    if (options.updateMealStreak) {
      const s = updateStreakValue(
        nextStreak.mealLoggingStreak,
        nextStreak.lastMealLogDate,
        options.actionDate
      );
      nextStreak.mealLoggingStreak = s.streak;
      nextStreak.lastMealLogDate = s.lastDate;
    }
    if (options.updateWaterStreak) {
      const s = updateStreakValue(
        nextStreak.waterStreak,
        nextStreak.lastWaterDate,
        options.actionDate
      );
      nextStreak.waterStreak = s.streak;
      nextStreak.lastWaterDate = s.lastDate;
    }
    if (options.updateLearningStreak) {
      const s = updateStreakValue(
        nextStreak.learningStreak,
        nextStreak.lastLearningDate,
        today
      );
      nextStreak.learningStreak = s.streak;
      nextStreak.lastLearningDate = s.lastDate;
    }

    // Evaluate daily missions for today
    let missions =
      state.dailyMissions.length > 0 && state.dailyMissions[0].date === today
        ? state.dailyMissions
        : buildDailyMissionsForDate(today);

    const todayFoodLogs = state.foodLogs.filter((f) => f.date === today);
    const todayWaterLogs = state.waterLogs.filter((w) => w.date === today);
    const todayLessonsCompleted = state.lessonProgress.filter(
      (l) => l.completed && l.completedAt?.slice(0, 10) === today
    ).length;

    const missionEval = evaluateDailyMissions({
      missions,
      todayFoodLogs,
      todayWaterLogs,
      todayLessonsCompleted,
    });
    missions = missionEval.updatedMissions;
    if (missionEval.xpToAward > 0) {
      const res = awardCappedXP(nextXP, today, 'daily_mission_bonus', missionEval.xpToAward);
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    // Evaluate weekly challenges
    let challenges =
      state.weeklyChallenges.length > 0 && state.weeklyChallenges[0].weekKey === weekKey
        ? state.weeklyChallenges
        : buildWeeklyChallengesForWeek(weekKey);

    const weekFoodLogs = state.foodLogs.filter((f) => weekDates.includes(f.date));
    const weekWaterLogs = state.waterLogs.filter((w) => weekDates.includes(w.date));
    const totalCompletedLessons = state.lessonProgress.filter((l) => l.completed).length;

    const challengeEval = evaluateWeeklyChallenges({
      challenges,
      weekFoodLogs,
      weekWaterLogs,
      totalCompletedLessons,
    });
    challenges = challengeEval.updatedChallenges;
    if (challengeEval.xpToAward > 0) {
      const res = awardCappedXP(nextXP, today, 'weekly_challenge_bonus', challengeEval.xpToAward);
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    // Evaluate achievements
    const achEval = evaluateAchievements({
      achievements: state.achievements,
      allFoodLogs: state.foodLogs,
      allWaterLogs: state.waterLogs,
      lessonProgress: state.lessonProgress,
      streak: nextStreak,
      nowIso,
    });
    const nextAchievements = achEval.updatedAchievements;
    if (achEval.xpToAward > 0) {
      const res = awardCappedXP(nextXP, today, 'achievement_bonus', achEval.xpToAward);
      nextXP = res.updatedXP;
      totalAwarded += res.awardedAmount;
    }

    await chopwellRepository.saveGamificationState({
      userXP: nextXP,
      userStreak: nextStreak,
      achievements: nextAchievements,
      dailyMissions: missions,
      weeklyChallenges: challenges,
    });

    set({
      userXP: nextXP,
      userStreak: nextStreak,
      achievements: nextAchievements,
      dailyMissions: missions,
      weeklyChallenges: challenges,
    });

    if (totalAwarded > 0) {
      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: 'xp_earned',
        metadata: { amount: totalAwarded },
        timestamp: nowIso,
      };
      await chopwellRepository.trackAnalytics(ev);
      set((s) => ({ analyticsEvents: [...s.analyticsEvents, ev] }));
    }

    if (achEval.newlyUnlocked.length > 0) {
      get().showToast({
        message: `Badge unlocked: ${achEval.newlyUnlocked[0].name}!`,
        subtext: `+${totalAwarded} XP earned`,
        tone: 'celebration',
        undoEntryIds: options.undoIds,
      });
    } else if (options.toastPrefix) {
      get().showToast({
        message: options.toastPrefix,
        subtext: totalAwarded > 0 ? `+${totalAwarded} XP earned` : undefined,
        tone: 'success',
        undoEntryIds: options.undoIds,
      });
    }
  };

  return {
    isHydrated: false,
    selectedDate: getLagosDateString(),
    profile: null,
    consent: null,
    foods: [],
    foodLogs: [],
    compositeMeals: [],
    waterLogs: [],
    weightLogs: [],
    lessonProgress: [],
    dailyMissions: [],
    weeklyChallenges: [],
    achievements: [],
    userXP: {
      id: 'singleton',
      totalXP: 0,
      levelIndex: 1,
      levelTitle: 'Beginner',
      dailyActionCounts: {},
    },
    userStreak: {
      id: 'singleton',
      mealLoggingStreak: 0,
      learningStreak: 0,
      waterStreak: 0,
    },
    reminders: [],
    feedbackItems: [],
    analyticsEvents: [],
    toast: null,

    hydrate: async () => {
      const data = await chopwellRepository.loadAllState();
      if (data.profile?.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      set({
        isHydrated: true,
        selectedDate: getLagosDateString(),
        ...data,
      });
    },

    setSelectedDate: async (date) => {
      set({ selectedDate: date });
    },

    dismissToast: () => set({ toast: null }),

    showToast: (toast) => {
      const id = makeId('toast');
      set({ toast: { ...toast, id } });
      setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 4800);
    },

    acceptConsent: async () => {
      const consent: ConsentRecord = {
        id: 'singleton',
        acceptedPrivacyAndDisclaimer: true,
        acceptedAnalyticsLocal: true,
        acceptedAt: new Date().toISOString(),
      };
      await chopwellRepository.saveConsent(consent);
      set({ consent });
    },

    completeOnboarding: async (profile) => {
      await chopwellRepository.saveProfile(profile);
      const initialWeight: WeightEntry = {
        id: makeId('wt'),
        date: getLagosDateString(),
        weightKg: profile.weightKg,
        note: 'Starting check-in',
        loggedAt: new Date().toISOString(),
      };
      await chopwellRepository.addWeightLog(initialWeight);
      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: 'onboarding_completed',
        metadata: { goal: profile.goal.primaryGoal, safetyProtected: profile.goal.isSafetyProtected },
        timestamp: new Date().toISOString(),
      };
      await chopwellRepository.trackAnalytics(ev);
      set((s) => ({
        profile,
        weightLogs: [...s.weightLogs, initialWeight],
        analyticsEvents: [...s.analyticsEvents, ev],
      }));
    },

    updateProfile: async (partial) => {
      const current = get().profile;
      if (!current) return;
      const merged: UserProfile = {
        ...current,
        ...partial,
        updatedAt: new Date().toISOString(),
      };
      // Recalculate goal when measurements/activity/safety flags change
      const goal = buildNutritionGoal({
        age: merged.age,
        sex: merged.sex,
        weightKg: merged.weightKg,
        heightCm: merged.heightCm,
        activityLevel: merged.activityLevel,
        primaryGoal: partial.goal?.primaryGoal ?? merged.goal.primaryGoal,
        targetWeightKg: partial.goal?.targetWeightKg ?? merged.goal.targetWeightKg,
        isPregnantOrBreastfeeding: merged.isPregnantOrBreastfeeding,
        hasMedicalConditionFlag: merged.hasMedicalConditionFlag,
        calorieTargetsEnabled:
          partial.goal?.calorieTargetsEnabled ?? merged.goal.calorieTargetsEnabled,
        customWaterTargetMl: partial.goal?.waterTargetMl ?? merged.goal.waterTargetMl,
      });
      const updated = { ...merged, goal };
      await chopwellRepository.saveProfile(updated);
      set({ profile: updated });
    },

    toggleTheme: async () => {
      const current = get().profile;
      const nextTheme = current?.theme === 'dark' ? 'light' : 'dark';
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      if (current) {
        const updated = { ...current, theme: nextTheme as 'light' | 'dark' };
        await chopwellRepository.saveProfile(updated);
        set({ profile: updated });
      }
    },

    logFoodEntry: async (entryInput) => {
      const entry: FoodLogEntry = {
        ...entryInput,
        id: makeId('flog'),
        loggedAt: new Date().toISOString(),
      };
      await chopwellRepository.addFoodLog(entry);
      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: 'meal_logged',
        metadata: { mealType: entry.mealType, foodId: entry.foodId },
        timestamp: entry.loggedAt,
      };
      await chopwellRepository.trackAnalytics(ev);

      set((s) => ({
        foodLogs: [...s.foodLogs, entry],
        analyticsEvents: [...s.analyticsEvents, ev],
      }));

      await syncGamification({
        actionDate: entry.date,
        awardMealXP: true,
        updateMealStreak: true,
        toastPrefix: `Logged ${entry.foodName}`,
        undoIds: [entry.id],
      });
    },

    logCompositeMeal: async (meal, mealType, date) => {
      const targetDate = date ?? get().selectedDate;
      const nowIso = new Date().toISOString();
      const foodsMap = new Map(get().foods.map((f) => [f.id, f]));

      const entries: FoodLogEntry[] = meal.items.map((item) => {
        const food = foodsMap.get(item.foodId);
        return {
          id: makeId('flog'),
          date: targetDate,
          mealType,
          foodId: item.foodId,
          foodName: item.foodName,
          category: food?.category ?? 'Other common foods',
          preparation: item.preparation as CookingMethod,
          portionId: item.portionId,
          portionLabel: item.portionLabel,
          quantity: item.quantity,
          grams: item.grams,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          confidence: food?.confidence ?? 'Estimated',
          compositeMealId: meal.id,
          loggedAt: nowIso,
        };
      });

      await chopwellRepository.addFoodLogs(entries);
      set((s) => ({ foodLogs: [...s.foodLogs, ...entries] }));

      await syncGamification({
        actionDate: targetDate,
        awardMealXP: true,
        updateMealStreak: true,
        toastPrefix: `Logged ${meal.name}`,
        undoIds: entries.map((e) => e.id),
      });
    },

    updateFoodLogEntry: async (entry) => {
      await chopwellRepository.addFoodLog(entry);
      set((s) => ({
        foodLogs: s.foodLogs.map((item) => (item.id === entry.id ? entry : item)),
      }));
      get().showToast({ message: `Updated ${entry.foodName}`, tone: 'info' });
    },

    deleteFoodLogEntry: async (id) => {
      const existing = get().foodLogs.find((f) => f.id === id);
      await chopwellRepository.deleteFoodLog(id);
      set((s) => ({
        foodLogs: s.foodLogs.filter((item) => item.id !== id),
      }));
      if (existing) {
        get().showToast({ message: `Removed ${existing.foodName}`, tone: 'info' });
      }
    },

    undoFoodLogs: async (ids) => {
      for (const id of ids) {
        await chopwellRepository.deleteFoodLog(id);
      }
      set((s) => ({
        foodLogs: s.foodLogs.filter((item) => !ids.includes(item.id)),
        toast: null,
      }));
    },

    toggleFavouriteFood: async (foodId) => {
      const food = get().foods.find((f) => f.id === foodId);
      if (!food) return;
      const updated = { ...food, isFavourite: !food.isFavourite };
      await chopwellRepository.saveFood(updated);
      set((s) => ({
        foods: s.foods.map((f) => (f.id === foodId ? updated : f)),
      }));
    },

    createCustomFood: async (input) => {
      const newFood: Food = {
        ...input,
        id: makeId('custom'),
        confidence: 'User-provided',
        source: 'Added by user',
        isCustom: true,
        isFavourite: true,
        createdAt: new Date().toISOString(),
      };
      await chopwellRepository.saveFood(newFood);
      set((s) => ({ foods: [newFood, ...s.foods] }));
      return newFood;
    },

    saveCompositeMeal: async (mealInput) => {
      const meal: CompositeMeal = {
        ...mealInput,
        id: makeId('combo'),
        createdAt: new Date().toISOString(),
      };
      await chopwellRepository.saveCompositeMeal(meal);
      set((s) => ({ compositeMeals: [meal, ...s.compositeMeals] }));
      return meal;
    },

    deleteCompositeMeal: async (id) => {
      await chopwellRepository.deleteCompositeMeal(id);
      set((s) => ({ compositeMeals: s.compositeMeals.filter((m) => m.id !== id) }));
    },

    logWater: async (containerLabel, amountMl, date) => {
      const targetDate = date ?? get().selectedDate;
      const entry: WaterEntry = {
        id: makeId('water'),
        date: targetDate,
        containerLabel,
        amountMl,
        loggedAt: new Date().toISOString(),
      };
      await chopwellRepository.addWaterLog(entry);
      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: 'water_logged',
        metadata: { amountMl },
        timestamp: entry.loggedAt,
      };
      await chopwellRepository.trackAnalytics(ev);

      set((s) => ({
        waterLogs: [...s.waterLogs, entry],
        analyticsEvents: [...s.analyticsEvents, ev],
      }));

      await syncGamification({
        actionDate: targetDate,
        awardWaterXP: true,
        updateWaterStreak: true,
        toastPrefix: `+${amountMl}ml water logged`,
      });
    },

    deleteWaterEntry: async (id) => {
      await chopwellRepository.deleteWaterLog(id);
      set((s) => ({ waterLogs: s.waterLogs.filter((w) => w.id !== id) }));
    },

    logWeight: async (weightKg, note, date) => {
      const targetDate = date ?? get().selectedDate;
      const entry: WeightEntry = {
        id: makeId('wt'),
        date: targetDate,
        weightKg,
        note,
        loggedAt: new Date().toISOString(),
      };
      await chopwellRepository.addWeightLog(entry);
      set((s) => ({ weightLogs: [...s.weightLogs, entry] }));
      await get().updateProfile({ weightKg });
      get().showToast({ message: `Saved weight check-in (${weightKg} kg)`, tone: 'success' });
    },

    completeLesson: async (lessonId, score, totalQuestions, xpReward) => {
      const existing = get().lessonProgress.find((l) => l.lessonId === lessonId);
      const alreadyRewarded = existing?.xpAwarded ?? false;
      const nowIso = new Date().toISOString();

      const progress: LessonProgress = {
        lessonId,
        completed: true,
        score,
        totalQuestions,
        completedAt: existing?.completedAt ?? nowIso,
        xpAwarded: true,
      };
      await chopwellRepository.saveLessonProgress(progress);

      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: 'lesson_completed',
        metadata: { lessonId, score, totalQuestions },
        timestamp: nowIso,
      };
      await chopwellRepository.trackAnalytics(ev);

      set((s) => ({
        lessonProgress: [
          ...s.lessonProgress.filter((l) => l.lessonId !== lessonId),
          progress,
        ],
        analyticsEvents: [...s.analyticsEvents, ev],
      }));

      await syncGamification({
        actionDate: getLagosDateString(),
        lessonXP: alreadyRewarded ? 0 : xpReward,
        updateLearningStreak: true,
        toastPrefix: alreadyRewarded ? 'Lesson reviewed!' : 'Lesson completed!',
      });
    },

    toggleReminder: async (id) => {
      const updated = get().reminders.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      );
      await chopwellRepository.saveReminders(updated);
      set({ reminders: updated });
    },

    submitFeedback: async (type, title, details) => {
      const item: FeedbackItem = {
        id: makeId('fb'),
        type,
        title,
        details,
        createdAt: new Date().toISOString(),
      };
      await chopwellRepository.addFeedback(item);
      if (type === 'missing_food') {
        const ev: AnalyticsEvent = {
          id: makeId('evt'),
          eventType: 'food_not_found',
          metadata: { title },
          timestamp: item.createdAt,
        };
        await chopwellRepository.trackAnalytics(ev);
        set((s) => ({
          feedbackItems: [item, ...s.feedbackItems],
          analyticsEvents: [...s.analyticsEvents, ev],
        }));
      } else {
        set((s) => ({ feedbackItems: [item, ...s.feedbackItems] }));
      }
      get().showToast({
        message: type === 'missing_food' ? 'Food request saved locally' : 'Feedback saved—thank you!',
        tone: 'success',
      });
    },

    recordSearchEvent: async (query, resultCount) => {
      if (!query.trim()) return;
      const ev: AnalyticsEvent = {
        id: makeId('evt'),
        eventType: resultCount === 0 ? 'food_not_found' : 'food_searched',
        metadata: { query: query.trim(), resultCount },
        timestamp: new Date().toISOString(),
      };
      await chopwellRepository.trackAnalytics(ev);
      set((s) => ({ analyticsEvents: [...s.analyticsEvents, ev] }));
    },

    exportDataJson: async () => {
      return chopwellRepository.exportAllUserData();
    },

    resetAllData: async () => {
      await chopwellRepository.deleteAllLocalData();
      try {
        localStorage.removeItem('chopwell_onboarding_draft_v1');
      } catch {
        // ignore
      }
      document.documentElement.classList.remove('dark');
      const data = await chopwellRepository.loadAllState();
      set({
        selectedDate: getLagosDateString(),
        toast: null,
        ...data,
      });
    },
  };
});
