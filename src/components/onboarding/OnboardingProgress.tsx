import React from 'react';
import { motion } from 'motion/react';

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  stepLabel?: string;
}

export const OnboardingProgress: React.FC<OnboardingProgressProps> = ({
  currentStep,
  totalSteps,
  stepLabel,
}) => {
  const percent = Math.min(100, Math.max(0, Math.round((currentStep / totalSteps) * 100)));

  return (
    <div className="space-y-1.5" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="flex items-center justify-between text-xs font-semibold text-[var(--cw-ink-muted)]">
        <span className="truncate">{stepLabel || `Step ${currentStep} of ${totalSteps}`}</span>
        <span className="tabular-nums text-[#144D36] dark:text-[#4ADE80] font-bold">
          {percent}%
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] overflow-hidden p-0.5">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#144D36] via-[#1D6A4A] to-[#4ADE80]"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        />
      </div>

      <div className="flex items-center justify-center gap-1.5 pt-0.5" aria-hidden="true">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNum = idx + 1;
          const isCurrent = stepNum === currentStep;
          const isDone = stepNum < currentStep;
          return (
            <div key={stepNum} className="relative h-1.5 flex items-center justify-center">
              {isCurrent ? (
                <motion.span
                  layoutId="onboardingActiveStepDot"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="block w-6 h-1.5 rounded-full bg-[#FACC15]"
                />
              ) : (
                <span
                  className={`block h-1.5 rounded-full transition-colors duration-200 ${
                    isDone
                      ? 'w-2.5 bg-[#144D36] dark:bg-[#4ADE80]'
                      : 'w-1.5 bg-[var(--cw-border)]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
