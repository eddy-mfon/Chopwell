import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { OnboardingBackdrop } from './OnboardingBackdrop';
import { OnboardingProgress } from './OnboardingProgress';

interface OnboardingLayoutProps {
  currentStep: number;
  totalSteps: number;
  stepLabel?: string;
  onBack?: () => void;
  canGoBack?: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export const OnboardingLayout: React.FC<OnboardingLayoutProps> = ({
  currentStep,
  totalSteps,
  stepLabel,
  onBack,
  canGoBack = true,
  children,
  footer,
}) => {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-full flex flex-col justify-between bg-[var(--cw-bg)] relative overflow-hidden">
        <OnboardingBackdrop step={currentStep} variant="wizard" />

        {/* Top Navigation & Progress */}
        <header className="relative z-10 px-5 pt-5 pb-3 flex items-center gap-3">
          {canGoBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-11 h-11 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center text-[var(--cw-ink)] hover:bg-[var(--cw-surface-muted)] active:scale-95 transition-all shrink-0 shadow-xs"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-11 h-11 shrink-0" />
          )}

          <div className="flex-1 min-w-0">
            <OnboardingProgress
              currentStep={currentStep}
              totalSteps={totalSteps}
              stepLabel={stepLabel}
            />
          </div>
        </header>

        {/* Central Balanced Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-5 py-4 w-full max-w-[390px] mx-auto">
          {children}
        </div>

        {/* Bottom Primary CTA Zone */}
        <footer className="relative z-10 px-5 pb-6 pt-3 w-full max-w-[390px] mx-auto space-y-2">
          {footer}
        </footer>
      </div>
    </MotionConfig>
  );
};
