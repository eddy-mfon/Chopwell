/**
 * File: src/store/useChopwellExtensionsStore.ts
 * Purpose: Standalone Zustand store (persisted to localStorage) for saved
 * regular meals, local groups, invite codes, and 1-tap meal logging into
 * the main useChopwellStore without altering it.
 */



import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  LocalGroup,
  SavedRegularMeal,
  SavedRegularMealItem,
} from '../types/chopwellExtensions';
import { MealType } from '../types/models';
import { useChopwellStore } from './useChopwellStore';

const makeId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const makeInviteCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();

const SEED_GROUPS: LocalGroup[] = [
  {
    id: 'grp-lagos-campus',
    name: 'Campus Fit Squad',
    location: 'Lagos',
    inviteCode: 'CHOP26',
    description: 'Daily meal logging, water goals, and healthy swallow swaps.',
    createdAt: new Date().toISOString(),
    members: [
      { id: 'm-tunde', name: 'Tunde A.', xp: 840, mealStreak: 9, waterStreak: 6 },
      { id: 'm-amaka', name: 'Amaka O.', xp: 690, mealStreak: 7, waterStreak: 5 },
      { id: 'm-sadiq', name: 'Sadiq M.', xp: 520, mealStreak: 4, waterStreak: 3 },
    ],
  },
];

interface ChopwellExtensionsState {
  savedRegularMeals: SavedRegularMeal[];
  groups: LocalGroup[];
  joinedGroupIds: string[];

  saveRegularMeal: (
    name: string,
    defaultMealType: MealType,
    items: SavedRegularMealItem[]
  ) => SavedRegularMeal;
  deleteRegularMeal: (id: string) => void;
  logSavedRegularMeal: (id: string, mealTypeOverride?: MealType) => Promise<void>;

  createGroup: (name: string, location: string, description: string) => LocalGroup;
  joinGroupByCode: (inviteCode: string) => { ok: boolean; message: string };
  leaveGroup: (groupId: string) => void;
}

export const useChopwellExtensionsStore = create<ChopwellExtensionsState>()(
  persist(
    (set, get) => ({
      savedRegularMeals: [],
      groups: SEED_GROUPS,
      joinedGroupIds: ['grp-lagos-campus'],

      saveRegularMeal: (name, defaultMealType, items) => {
        const totals = items.reduce(
          (acc, item) => ({
            calories: acc.calories + item.calories,
            protein: acc.protein + item.protein,
            carbs: acc.carbs + item.carbs,
            fat: acc.fat + item.fat,
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );

        const meal: SavedRegularMeal = {
          id: makeId('reg'),
          name: name.trim() || 'Saved Meal',
          defaultMealType,
          items,
          totalCalories: Math.round(totals.calories),
          totalProtein: Math.round(totals.protein * 10) / 10,
          totalCarbs: Math.round(totals.carbs * 10) / 10,
          totalFat: Math.round(totals.fat * 10) / 10,
          timesLogged: 0,
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ savedRegularMeals: [meal, ...s.savedRegularMeals] }));
        return meal;
      },

      deleteRegularMeal: (id) => {
        set((s) => ({
          savedRegularMeals: s.savedRegularMeals.filter((m) => m.id !== id),
        }));
      },

      logSavedRegularMeal: async (id, mealTypeOverride) => {
        const meal = get().savedRegularMeals.find((m) => m.id === id);
        if (!meal) return;

        const baseStore = useChopwellStore.getState();
        const targetDate = baseStore.selectedDate;
        const mealType = mealTypeOverride ?? meal.defaultMealType;

        for (const item of meal.items) {
          await baseStore.logFoodEntry({
            date: targetDate,
            mealType,
            foodId: item.foodId,
            foodName: item.foodName,
            category: item.category,
            preparation: item.preparation,
            portionId: item.portionId,
            portionLabel: item.portionLabel,
            quantity: item.quantity,
            grams: item.grams,
            calories: item.calories,
            protein: item.protein,
            carbs: item.carbs,
            fat: item.fat,
            fibre: item.fibre,
            confidence: 'Estimated',
          });
        }

        set((s) => ({
          savedRegularMeals: s.savedRegularMeals.map((m) =>
            m.id === id ? { ...m, timesLogged: m.timesLogged + 1 } : m
          ),
        }));
      },

      createGroup: (name, location, description) => {
        const newGroup: LocalGroup = {
          id: makeId('grp'),
          name: name.trim(),
          location: location.trim() || 'Nigeria',
          inviteCode: makeInviteCode(),
          description: description.trim() || 'Local Chopwell accountability group.',
          members: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          groups: [newGroup, ...s.groups],
          joinedGroupIds: [...s.joinedGroupIds, newGroup.id],
        }));
        return newGroup;
      },

      joinGroupByCode: (inviteCode) => {
        const code = inviteCode.trim().toUpperCase();
        const group = get().groups.find((g) => g.inviteCode.toUpperCase() === code);
        if (!group) {
          return { ok: false, message: 'No group found with that invite code.' };
        }
        if (get().joinedGroupIds.includes(group.id)) {
          return { ok: false, message: `You are already in ${group.name}.` };
        }
        set((s) => ({ joinedGroupIds: [...s.joinedGroupIds, group.id] }));
        return { ok: true, message: `Joined ${group.name}!` };
      },

      leaveGroup: (groupId) => {
        set((s) => ({
          joinedGroupIds: s.joinedGroupIds.filter((id) => id !== groupId),
        }));
      },
    }),
    { name: 'chopwell_extensions_v1' }
  )
);