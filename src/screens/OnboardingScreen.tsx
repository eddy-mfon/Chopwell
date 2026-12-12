import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Apple,
  Armchair,
  ArrowRight,
  Beef,
  Cookie,
  Drumstick,
  Dumbbell,
  Fish,
  Footprints,
  HeartPulse,
  Leaf,
  Scale,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedPrimaryButton } from '../components/onboarding/AnimatedPrimaryButton';
import { IllustratedOption } from '../components/onboarding/IllustratedOption';
import { MultiSelectChip } from '../components/onboarding/MultiSelectChip';
import { OnboardingComplete } from '../components/onboarding/OnboardingComplete';
import { OnboardingInput } from '../components/onboarding/OnboardingInput';
import { OnboardingLayout } from '../components/onboarding/OnboardingLayout';
import { OnboardingQuestion } from '../components/onboarding/OnboardingQuestion';
import { SelectionCard } from '../components/onboarding/SelectionCard';
import { StepTransition } from '../components/onboarding/StepTransition';
import { buildNutritionGoal } from '../engine/nutrition';
import { useChopwellStore } from '../store/useChopwellStore';
import { ActivityLevel, PrimaryGoalType, SexOption, UserProfile } from '../types/models';

const DRAFT_KEY = 'chopwell_onboarding_draft_v1';

interface OnboardingDraft {
  step: number;
  name: string;
  primaryGoal: PrimaryGoalType;
  foodPreferences: string[];
  activityLevel: ActivityLevel;
  age: string;
  sex: SexOption;
  weightKg: string;
  heightCm: string;
  targetWeightKg: string;
  calorieTargetsEnabled: boolean;
  isPregnantOrBreastfeeding: boolean;
  hasMedicalConditionFlag: boolean;
}

const DEFAULT_DRAFT: OnboardingDraft = {
  step: 1,
  name: '',
  primaryGoal: 'eat_healthier',
  foodPreferences: ['Rice', 'Swallows', 'Beans'],
  activityLevel: 'lightly_active',
  age: '24',
  sex: 'prefer_not_to_say',
  weightKg: '68',
  heightCm: '170',
  targetWeightKg: '',
  calorieTargetsEnabled: true,
  isPregnantOrBreastfeeding: false,
  hasMedicalConditionFlag: false,
};

const GOAL_CARDS: {
  id: PrimaryGoalType;
  title: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'eat_healthier',
    title: 'Eat healthier',
    description: 'Better meal balance without strict dieting',
    icon: <HeartPulse className="w-6 h-6" />,
  },
  {
    id: 'lose_weight',
    title: 'Lose weight',
    description: 'Gentle, steady portion awareness',
    icon: <TrendingDown className="w-6 h-6" />,
  },
  {
    id: 'build_muscle',
    title: 'Build muscle',
    description: 'Support strength with solid protein',
    icon: <Dumbbell className="w-6 h-6" />,
  },
  {
    id: 'gain_weight',
    title: 'Gain weight',
    description: 'Nourishing energy surplus each day',
    icon: <TrendingUp className="w-6 h-6" />,
  },
  {
    id: 'maintain_weight',
    title: 'Maintain my weight',
    description: 'Stay steady and consistent long-term',
    icon: <Scale className="w-6 h-6" />,
  },
];

const FOOD_PREF_OPTIONS: {
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}[] = [
  { label: 'Rice', sublabel: 'Jollof, Fried, Ofada', icon: <Utensils className="w-5 h-5" /> },
  { label: 'Swallows', sublabel: 'Eba, Amala, Fufu', icon: <Cookie className="w-5 h-5" /> },
  { label: 'Beans', sublabel: 'Ewa riro, Moi moi', icon: <Sparkles className="w-5 h-5" /> },
  { label: 'Fish', sublabel: 'Titus, Catfish', icon: <Fish className="w-5 h-5" /> },
  { label: 'Chicken', sublabel: 'Grilled or stewed', icon: <Drumstick className="w-5 h-5" /> },
  { label: 'Beef & Suya', sublabel: 'Suya, lean beef', icon: <Beef className="w-5 h-5" /> },
  { label: 'Vegetables', sublabel: 'Ugu, Efo, Okra', icon: <Leaf className="w-5 h-5" /> },
  { label: 'Fruits', sublabel: 'Banana, Orange, Pawpaw', icon: <Apple className="w-5 h-5" /> },
];

const ACTIVITY_OPTIONS: {
  id: ActivityLevel;
  title: string;
  subtitle: string;
  illustration: React.ReactNode;
}[] = [
  {
    id: 'sedentary',
    title: 'Mostly sitting',
    subtitle: 'Desk work or studying most of the day',
    illustration: <Armchair className="w-6 h-6" />,
  },
  {
    id: 'lightly_active',
    title: 'Lightly active',
    subtitle: 'Daily walks, chores, or light errands',
    illustration: <Footprints className="w-6 h-6" />,
  },
  {
    id: 'moderately_active',
    title: 'Moderately active',
    subtitle: 'On your feet or training 3–5x/week',
    illustration: <Activity className="w-6 h-6" />,
  },
  {
    id: 'very_active',
    title: 'Very active',
    subtitle: 'Physical work or intense training daily',
    illustration: <Zap className="w-6 h-6" />,
  },
];

const STEP_LABELS = [
  'Your name',
  'Your goal',
  'Food favourites',
  'Daily routine',
  'Quick details',
  'All set',
];

export const OnboardingScreen: React.FC = () => {
  const completeOnboarding = useChopwellStore((s) => s.completeOnboarding);

  const [draft, setDraft] = useState<OnboardingDraft>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage read failure
    }
    return DEFAULT_DRAFT;
  });
  const [direction, setDirection] = useState(1);
  const [mascotError, setMascotError] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage write failure
    }
  }, [draft]);

  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [draft.step]);

  const updateDraft = (patch: Partial<OnboardingDraft>) => {
    setError('');
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const toggleFoodPref = (label: string) => {
    setDraft((prev) => {
      const exists = prev.foodPreferences.includes(label);
      return {
        ...prev,
        foodPreferences: exists
          ? prev.foodPreferences.filter((x) => x !== label)
          : [...prev.foodPreferences, label],
      };
    });
  };

  const parsedAge = Math.max(10, Math.min(100, Number(draft.age) || 24));
  const parsedWeight = Math.max(30, Math.min(250, Number(draft.weightKg) || 68));
  const parsedHeight = Math.max(110, Math.min(230, Number(draft.heightCm) || 170));

  const previewGoal = useMemo(
    () =>
      buildNutritionGoal({
        age: parsedAge,
        sex: draft.sex,
        weightKg: parsedWeight,
        heightCm: parsedHeight,
        activityLevel: draft.activityLevel,
        primaryGoal: draft.primaryGoal,
        targetWeightKg: draft.targetWeightKg ? Number(draft.targetWeightKg) : undefined,
        isPregnantOrBreastfeeding: draft.isPregnantOrBreastfeeding,
        hasMedicalConditionFlag: draft.hasMedicalConditionFlag,
        calorieTargetsEnabled: draft.calorieTargetsEnabled,
      }),
    [parsedAge, draft, parsedWeight, parsedHeight]
  );

  const handleNext = () => {
    if (draft.step === 1 && !draft.name.trim()) {
      setError('Tell us what to call you first.');
      return;
    }
    if (draft.step < 6) {
      setDirection(1);
      updateDraft({ step: draft.step + 1 });
    }
  };

  const handleBack = () => {
    if (draft.step > 1) {
      setDirection(-1);
      updateDraft({ step: draft.step - 1 });
    }
  };

  const handleSkip = () => {
    setDirection(1);
    updateDraft({ step: draft.step + 1 });
  };

  const handleFinish = async () => {
    const now = new Date().toISOString();
    const profile: UserProfile = {
      id: 'singleton',
      name: draft.name.trim() || 'Friend',
      age: parsedAge,
      sex: draft.sex,
      weightKg: parsedWeight,
      heightCm: parsedHeight,
      activityLevel: draft.activityLevel,
      dietaryPreferences: draft.foodPreferences,
      allergies: [],
      isPregnantOrBreastfeeding: draft.isPregnantOrBreastfeeding,
      hasMedicalConditionFlag: draft.hasMedicalConditionFlag,
      goal: previewGoal,
      onboardingCompleted: true,
      unitPreference: 'local',
      theme: 'light',
      createdAt: now,
      updatedAt: now,
    };
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    await completeOnboarding(profile);
  };

  const firstName = draft.name.trim() || 'Friend';

  return (
    <OnboardingLayout
      currentStep={draft.step}
      totalSteps={6}
      stepLabel={STEP_LABELS[draft.step - 1]}
      canGoBack={draft.step > 1}
      onBack={handleBack}
      footer={
        draft.step < 6 ? (
          <div className="space-y-2">
            <AnimatedPrimaryButton onClick={handleNext} variant="yellow">
              <span>{draft.step === 5 ? 'See My Plan' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </AnimatedPrimaryButton>
            {(draft.step === 3 || draft.step === 5) && (
              <button
                type="button"
                onClick={handleSkip}
                className="w-full min-h-[38px] text-xs font-semibold text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)]"
              >
                Skip for now
              </button>
            )}
          </div>
        ) : (
          <AnimatedPrimaryButton onClick={handleFinish} variant="yellow">
            <span>Explore Chopwell</span>
            <ArrowRight className="w-4 h-4" />
          </AnimatedPrimaryButton>
        )
      }
    >
      <StepTransition stepKey={draft.step} direction={direction}>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 text-center text-xs font-semibold text-red-600 bg-red-50 dark:bg-red-950/40 rounded-xl py-2 px-3"
          >
            {error}
          </motion.p>
        )}

        {draft.step === 1 && (
          <div className="space-y-4">
            {/* Illustrated Calabash Mascot Emblem */}
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="w-28 h-28 mx-auto rounded-3xl overflow-hidden border-2 border-[var(--cw-surface)] shadow-md bg-[#FAF7F0]"
            >
              {!mascotError ? (
                <img
                  src="/src/assets/images/onboarding_bowl_mascot_1796674383184.jpg"
                  alt="Chopwell calabash bowl filled with fresh greens and plantain"
                  referrerPolicy="no-referrer"
                  onError={() => setMascotError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#144D36] flex items-center justify-center">
                  <Utensils className="w-8 h-8 text-[#FACC15]" />
                </div>
              )}
            </motion.div>

            <OnboardingQuestion
              headline="What should we call you?"
              subtitle="So Chopwell can greet you like a friend."
            />

            <div className="space-y-3">
              <OnboardingInput
                label="Your first name or nickname"
                value={draft.name}
                onChange={(v) => updateDraft({ name: v })}
                placeholder="e.g. Eddy, Ada, Tunde"
                autoFocus
              />
              {draft.name.trim() && (
                <motion.p
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center text-sm font-semibold text-[#144D36] dark:text-[#4ADE80]"
                >
                  Nice to meet you, {draft.name.trim()}!
                </motion.p>
              )}
            </div>
          </div>
        )}

        {draft.step === 2 && (
          <div>
            <OnboardingQuestion
              headline={`Nice to meet you, ${firstName}! What would you like to achieve?`}
              subtitle="Pick the focus that matters most right now."
            />
            <div className="space-y-2.5">
              {GOAL_CARDS.map((card, idx) => (
                <SelectionCard
                  key={card.id}
                  index={idx}
                  selected={draft.primaryGoal === card.id}
                  onSelect={() => updateDraft({ primaryGoal: card.id })}
                  title={card.title}
                  description={card.description}
                  icon={card.icon}
                />
              ))}
            </div>
          </div>
        )}

        {draft.step === 3 && (
          <div>
            <OnboardingQuestion
              headline="Which Nigerian foods do you enjoy most?"
              subtitle="Tap a few favourites to tailor your quick log."
            />
            <div className="grid grid-cols-2 gap-2.5">
              {FOOD_PREF_OPTIONS.map((item, idx) => (
                <MultiSelectChip
                  key={item.label}
                  index={idx}
                  selected={draft.foodPreferences.includes(item.label)}
                  onToggle={() => toggleFoodPref(item.label)}
                  label={item.label}
                  sublabel={item.sublabel}
                  icon={item.icon}
                />
              ))}
            </div>
          </div>
        )}

        {draft.step === 4 && (
          <div>
            <OnboardingQuestion
              headline="One more thing. What does a typical day look like?"
              subtitle="Helps estimate your everyday energy needs."
            />
            <div className="space-y-2.5">
              {ACTIVITY_OPTIONS.map((act, idx) => (
                <IllustratedOption
                  key={act.id}
                  index={idx}
                  selected={draft.activityLevel === act.id}
                  onSelect={() => updateDraft({ activityLevel: act.id })}
                  title={act.title}
                  subtitle={act.subtitle}
                  illustration={act.illustration}
                />
              ))}
            </div>
          </div>
        )}

        {draft.step === 5 && (
          <div>
            <OnboardingQuestion
              headline="Let’s build your Chopwell experience"
              subtitle="Adjust your numbers or skip to track without targets."
              infoText="We only use age, height, weight, and sex locally on your phone to estimate an optional daily calorie guide. Under 18 or pregnancy automatically switches to gentle food learning."
            />

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <OnboardingInput
                  type="number"
                  label="Weight"
                  unit="kg"
                  min={30}
                  max={250}
                  step={1}
                  value={draft.weightKg}
                  onChange={(v) => updateDraft({ weightKg: v })}
                />
                <OnboardingInput
                  type="number"
                  label="Height"
                  unit="cm"
                  min={110}
                  max={230}
                  step={1}
                  value={draft.heightCm}
                  onChange={(v) => updateDraft({ heightCm: v })}
                />
              </div>

              <OnboardingInput
                type="number"
                label="Age"
                unit="yrs"
                min={10}
                max={100}
                step={1}
                value={draft.age}
                onChange={(v) => updateDraft({ age: v })}
              />

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'female', label: 'Female' },
                  { id: 'male', label: 'Male' },
                  { id: 'prefer_not_to_say', label: 'Prefer not' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updateDraft({ sex: s.id as SexOption })}
                    className={`min-h-[44px] rounded-2xl text-xs font-bold border-2 transition-colors ${
                      draft.sex === s.id
                        ? 'bg-[#144D36] text-white border-[#144D36]'
                        : 'bg-[var(--cw-surface)] text-[var(--cw-ink)] border-[var(--cw-border)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3 space-y-2 text-xs">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="font-semibold text-[var(--cw-ink)]">
                    Show daily calorie estimates
                  </span>
                  <input
                    type="checkbox"
                    checked={draft.calorieTargetsEnabled}
                    onChange={(e) => updateDraft({ calorieTargetsEnabled: e.target.checked })}
                    className="w-4 h-4 accent-[#144D36]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-[var(--cw-ink-muted)]">
                    Pregnant or breastfeeding
                  </span>
                  <input
                    type="checkbox"
                    checked={draft.isPregnantOrBreastfeeding}
                    onChange={(e) =>
                      updateDraft({ isPregnantOrBreastfeeding: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#144D36]"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {draft.step === 6 && (
          <OnboardingComplete
            name={firstName}
            goal={previewGoal}
            selectedPreferences={draft.foodPreferences}
          />
        )}
      </StepTransition>
    </OnboardingLayout>
  );
};
