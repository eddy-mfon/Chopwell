export type FoodCategory =
  | 'Rice and grains'
  | 'Swallows'
  | 'Soups and stews'
  | 'Proteins'
  | 'Vegetables'
  | 'Fruits'
  | 'Snacks'
  | 'Street foods'
  | 'Drinks'
  | 'Dairy and alternatives'
  | 'Other common foods';

export type DataConfidenceStatus =
  | 'Source-based'
  | 'Estimated'
  | 'User-provided'
  | 'Professionally verified';

export type CookingMethod =
  | 'Boiled'
  | 'Fried'
  | 'Grilled'
  | 'Roasted'
  | 'Steamed'
  | 'Light oil'
  | 'Normal oil'
  | 'Heavy oil'
  | 'Fresh / Raw'
  | 'Brewed / Blended';

export type PortionUnit =
  | 'derica'
  | 'cup'
  | 'plate'
  | 'wrap'
  | 'piece'
  | 'tablespoon'
  | 'serving spoon'
  | 'sachet'
  | 'bottle'
  | 'small'
  | 'medium'
  | 'large'
  | '100g';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export type SexOption = 'male' | 'female' | 'prefer_not_to_say';

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active';

export type PrimaryGoalType =
  | 'lose_weight'
  | 'gain_weight'
  | 'build_muscle'
  | 'maintain_weight'
  | 'eat_healthier';

export interface NutrientProfile {
  calories: number; // kcal per 100g
  protein: number; // grams per 100g
  carbs: number; // grams per 100g
  fat: number; // grams per 100g
  fibre?: number; // grams per 100g (undefined if unavailable)
}

export interface FoodAlias {
  label: string;
  language?: string;
}

export interface PortionOption {
  id: string;
  label: string;
  unit: PortionUnit;
  grams: number;
  description?: string;
}

export interface Food {
  id: string;
  name: string;
  aliases: FoodAlias[];
  category: FoodCategory;
  nutrientsPer100g: NutrientProfile;
  portions: PortionOption[];
  defaultPreparation: CookingMethod;
  availablePreparations: CookingMethod[];
  confidence: DataConfidenceStatus;
  source: string;
  isStreetFoodOrRestaurant?: boolean;
  notes?: string;
  isCustom?: boolean;
  isFavourite?: boolean;
  createdAt?: string;
}

export interface NutritionGoal {
  primaryGoal: PrimaryGoalType;
  targetWeightKg?: number;
  calorieTargetsEnabled: boolean;
  dailyCalorieTarget?: number; // undefined when tracking-only / safety override
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  waterTargetMl: number;
  isSafetyProtected: boolean;
  safetyReason?: string;
  isEstimateLabel: string;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  sex: SexOption;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  dietaryPreferences: string[];
  allergies: string[];
  isPregnantOrBreastfeeding: boolean;
  hasMedicalConditionFlag: boolean;
  medicalConditionNotes?: string;
  goal: NutritionGoal;
  onboardingCompleted: boolean;
  unitPreference: 'metric' | 'local';
  theme: 'light' | 'dark';
  createdAt: string;
  updatedAt: string;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD in Africa/Lagos
  mealType: MealType;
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
  confidence: DataConfidenceStatus;
  compositeMealId?: string;
  loggedAt: string;
}

export interface CompositeMealItem {
  foodId: string;
  foodName: string;
  portionId: string;
  portionLabel: string;
  quantity: number;
  preparation: CookingMethod;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface CompositeMeal {
  id: string;
  name: string;
  items: CompositeMealItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  isFavourite: boolean;
  createdAt: string;
}

export interface WaterEntry {
  id: string;
  date: string; // YYYY-MM-DD in Africa/Lagos
  containerLabel: string; // e.g., "Pure water sachet", "Cup", "Bottle"
  amountMl: number;
  loggedAt: string;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD in Africa/Lagos
  weightKg: number;
  note?: string;
  loggedAt: string;
}

export interface NutritionInsight {
  id: string;
  title: string;
  message: string;
  explanation: string;
  tone: 'positive' | 'nudge' | 'info';
  category: 'protein' | 'vegetables' | 'fruit' | 'hydration' | 'variety' | 'consistency';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonSlide {
  heading: string;
  body: string;
  nigerianExamples: { food: string; note: string }[];
  takeaway: string;
}

export interface Lesson {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xpReward: number;
  category: string;
  intro: string;
  slides: LessonSlide[];
  quiz: QuizQuestion[];
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  totalQuestions: number;
  completedAt?: string;
  xpAwarded: boolean;
}

export interface DailyMission {
  id: string;
  date: string;
  title: string;
  description: string;
  type: 'log_breakfast' | 'discover_food' | 'complete_lesson' | 'track_water' | 'log_fruit';
  targetCount: number;
  currentCount: number;
  completed: boolean;
  xpReward: number;
  xpClaimed: boolean;
}

export interface WeeklyChallenge {
  id: string;
  weekKey: string; // YYYY-Www in Africa/Lagos
  title: string;
  description: string;
  type: 'log_days' | 'unique_foods' | 'lessons_count' | 'water_days';
  targetCount: number;
  currentCount: number;
  completed: boolean;
  xpReward: number;
  xpClaimed: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  iconName: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface UserXP {
  id: string; // 'singleton'
  totalXP: number;
  levelIndex: number;
  levelTitle: string;
  dailyActionCounts: Record<string, Record<string, number>>; // date -> actionKey -> count
}

export interface UserStreak {
  id: string; // 'singleton'
  mealLoggingStreak: number;
  lastMealLogDate?: string;
  learningStreak: number;
  lastLearningDate?: string;
  waterStreak: number;
  lastWaterDate?: string;
}

export interface Reminder {
  id: string;
  label: string;
  time: string; // HH:mm
  enabled: boolean;
  type: 'meal' | 'water' | 'lesson';
}

export interface ConsentRecord {
  id: string; // 'singleton'
  acceptedPrivacyAndDisclaimer: boolean;
  acceptedAnalyticsLocal: boolean;
  acceptedAt: string;
}

export interface FeedbackItem {
  id: string;
  type: 'missing_food' | 'general_feedback';
  title: string;
  details: string;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  eventType:
    | 'onboarding_completed'
    | 'meal_logged'
    | 'food_searched'
    | 'food_not_found'
    | 'lesson_completed'
    | 'mission_completed'
    | 'xp_earned'
    | 'water_logged';
  metadata?: Record<string, string | number | boolean>;
  timestamp: string;
}
