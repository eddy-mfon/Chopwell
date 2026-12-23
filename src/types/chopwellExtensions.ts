/**
 * File: src/types/chopwellExtensions.ts
 * Purpose: Type definitions for the AI meal analyzer, saved regular meals,
 * local accountability groups, and leaderboard metrics.
 * Kept separate from src/types/models.ts to avoid modifying existing code.
 */



import { CookingMethod, FoodCategory, MealType, PortionUnit } from './models';

export interface AnalyzedFoodItem {
  name: string;
  category: FoodCategory;
  estimatedGrams: number;
  portionUnit: PortionUnit;
  portionLabel: string;
  preparation: CookingMethod;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre?: number;
  confidenceNote: string;
}

export interface FoodAnalysisResult {
  mealSummary: string;
  isPackagedFood: boolean;
  items: AnalyzedFoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  advice?: string;
}

export interface SavedRegularMealItem {
  foodId: string;
  foodName: string;
  category: FoodCategory;
  preparation: CookingMethod;
  portionId: string;
  portionLabel: string;
  quantity: number;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre?: number;
}

export interface SavedRegularMeal {
  id: string;
  name: string;
  defaultMealType: MealType;
  items: SavedRegularMealItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  timesLogged: number;
  createdAt: string;
}

export interface GroupMemberMetric {
  id: string;
  name: string;
  xp: number;
  mealStreak: number;
  waterStreak: number;
  isCurrentUser?: boolean;
}

export interface LocalGroup {
  id: string;
  name: string;
  location: string;
  inviteCode: string;
  description: string;
  members: GroupMemberMetric[];
  createdAt: string;
}