import React, { useState } from 'react';
import { CheckCircle2, Flame, ShieldAlert, Sparkles, Utensils } from 'lucide-react';
import { motion } from 'motion/react';
import { NutritionGoal, PrimaryGoalType } from '../../types/models';

interface OnboardingCompleteProps {
  name: string;
  goal: NutritionGoal;
  selectedPreferences: string[];
}

const GOAL_LABELS: Record<PrimaryGoalType, string> = {
  lose_weight: 'Gentle weight loss',
  gain_weight: 'Healthy weight gain',
  build_muscle: 'Build strength & muscle',
  maintain_weight: 'Maintain balance',
  eat_healthier: 'Eat healthier daily',
};

export const OnboardingComplete: React.FC<OnboardingCompleteProps> = ({
  name,
  goal,
  selectedPreferences,
}) => {
  const [artError, setArtError] = useState(false);

  return (
    <div className="space-y-4 text-center">
      {/* Celebratory Illustrated Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-3xl overflow-hidden bg-[#144D36] text-white shadow-lg"
      >
        <div className="relative h-36 w-full overflow-hidden">
          {!artError ? (
            <img
              src="/src/assets/images/onboarding_celebration_art_1796674384552.jpg"
              alt="Celebratory golden sunrise behind a warm Nigerian meal bowl and botanical leaves"
              referrerPolicy="no-referrer"
              onError={() => setArtError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#144D36] to-[#1D6A4A] flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-[#FACC15]" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#144D36] to-transparent"
          />
        </div>

        <div className="px-5 pb-5 -mt-2 text-left space-y-3 relative">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-[#FACC15]">Your Goal</p>
              <p className="text-base font-bold">{GOAL_LABELS[goal.primaryGoal]}</p>
            </div>
            {goal.dailyCalorieTarget ? (
              <div className="text-right tabular-nums">
                <p className="text-[11px] text-white/75">Daily est.</p>
                <p className="text-lg font-bold text-[#FACC15]">
                  {goal.dailyCalorieTarget.toLocaleString()} kcal
                </p>
              </div>
            ) : (
              <div className="text-right">
                <p className="text-[11px] text-white/75">Focus</p>
                <p className="text-xs font-bold text-[#FACC15]">Balanced Habits</p>
              </div>
            )}
          </div>

          {selectedPreferences.length > 0 && (
            <p className="text-xs text-white/80">
              Favourites noted: {selectedPreferences.slice(0, 4).join(', ')}
              {selectedPreferences.length > 4 ? ` +${selectedPreferences.length - 4} more` : ''}
            </p>
          )}

          <p className="text-[11px] text-white/70 border-t border-white/15 pt-2">
            {goal.isEstimateLabel}
          </p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.1 }}
      >
        <h1 className="text-2xl font-bold text-[var(--cw-ink)]">
          Your Chopwell journey starts here!
        </h1>
        <p className="text-sm text-[var(--cw-ink-muted)] mt-1">
          Welcome, <strong className="text-[var(--cw-ink)]">{name}</strong>. Everything is tailored for your everyday meals.
        </p>
      </motion.div>

      {/* Preview of First Recommended Action & Experience */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.16 }}
        className="space-y-2 text-left"
      >
        <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
            <Utensils className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[var(--cw-ink)]">First step: Log your next meal</p>
            <p className="text-[11px] text-[var(--cw-ink-muted)]">
              Tap the sunny yellow + button to try visual Nigerian food logging.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[var(--cw-ink)]">Zero-guilt missions & streaks</p>
            <p className="text-[11px] text-[var(--cw-ink-muted)]">
              Earn XP for logging meals, drinking water, and building variety.
            </p>
          </div>
        </div>
      </motion.div>

      {goal.safetyReason && (
        <div className="rounded-2xl bg-[#FEF3C7] text-[#78350F] p-3 text-left flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed font-medium">{goal.safetyReason}</p>
        </div>
      )}

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--cw-ink-muted)]">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#144D36] dark:text-[#4ADE80]" />
        <span>Saved privately on your device</span>
      </div>
    </div>
  );
};
