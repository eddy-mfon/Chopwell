import React, { useState } from 'react';
import { ArrowRight, Check, Info, Sparkles, Utensils } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { AnimatedPrimaryButton } from '../components/onboarding/AnimatedPrimaryButton';
import { OnboardingBackdrop } from '../components/onboarding/OnboardingBackdrop';
import { useChopwellStore } from '../store/useChopwellStore';

export const WelcomeScreen: React.FC = () => {
  const acceptConsent = useChopwellStore((s) => s.acceptConsent);
  const [imgError, setImgError] = useState(false);
  const [showPrivacyInfo, setShowPrivacyInfo] = useState(false);
  const [accepted, setAccepted] = useState(true);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-full flex flex-col justify-between p-6 bg-[var(--cw-bg)] relative overflow-hidden">
        <OnboardingBackdrop variant="welcome" />

        {/* Brand Mark */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#144D36] flex items-center justify-center shadow-sm">
              <svg viewBox="0 0 64 64" className="w-6 h-6" aria-hidden="true">
                <path d="M12 32h40c0 11-9 20-20 20S12 43 12 32z" fill="#FAF7F0" />
                <path d="M19 32c0-7 6-13 13-13s13 6 13 13H19z" fill="#FACC15" />
                <path d="M32 11c5 0 9 3 9 8-5 0-9-3-9-8z" fill="#4ADE80" />
              </svg>
            </div>
            <span className="font-display text-xl font-bold text-[#144D36] dark:text-[#4ADE80]">
              Chopwell
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacyInfo((v) => !v)}
            aria-label="Privacy and safety info"
            className="min-h-[38px] px-3 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] text-xs font-semibold text-[var(--cw-ink-muted)] flex items-center gap-1.5 hover:text-[var(--cw-ink)]"
          >
            <Info className="w-3.5 h-3.5 text-[#144D36] dark:text-[#4ADE80]" />
            <span>How it works</span>
          </button>
        </motion.div>

        {/* Central Visual & Hero Copy */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-4 space-y-5 text-center max-w-[360px] mx-auto">
          {/* Layered Chopwell Editorial Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full"
          >
            <div className="relative rounded-[32px] overflow-hidden border-4 border-[var(--cw-surface)] shadow-xl aspect-[4/3] bg-[#FAF7F0]">
              {!imgError ? (
                <img
                  src="/src/assets/images/onboarding_hero_art_1796674383542.jpg"
                  alt="Editorial gouache illustration of Nigerian jollof rice, fried plantain, and fresh ugu leaves"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#144D36] to-[#1D6A4A] flex flex-col items-center justify-center text-white p-6">
                  <Utensils className="w-10 h-10 text-[#FACC15] mb-2" />
                  <p className="font-display text-lg font-bold">Everyday Nigerian Food</p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#112A1F]/70 via-[#112A1F]/25 to-transparent"
              />
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white text-xs font-semibold">
                <span>Jollof · Plantain · Ugu · Moi Moi</span>
                <span className="text-[#FACC15] font-bold">Local Portions</span>
              </div>
            </div>

            {/* Playful Floating Scalloped Accent */}
            <motion.div
              animate={{ y: [0, -5, 0], rotate: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
              className="absolute -top-3 -right-2 w-14 h-14 flex items-center justify-center pointer-events-none"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full text-[#FACC15] drop-shadow" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M50 3c5 0 8.8 4.4 13.5 5.9 4.7 1.5 10.1-.1 13.8 3.6 3.7 3.7 2.1 9.1 3.6 13.8C82.4 31 87 34.8 87 40c0 5.2-4.6 9-6.1 13.7-1.5 4.7.1 10.1-3.6 13.8-3.7 3.7-9.1 2.1-13.8 3.6C58.8 72.6 55 77 50 77s-8.8-4.4-13.5-5.9c-4.7-1.5-10.1.1-13.8-3.6-3.7-3.7-2.1-9.1-3.6-13.8C17.6 49 13 45.2 13 40c0-5.2 4.6-9 6.1-13.7 1.5-4.7-.1-10.1 3.6-13.8 3.7-3.7 9.1-2.1 13.8-3.6C41.2 7.4 45 3 50 3z"
                />
              </svg>
              <Sparkles className="relative w-5 h-5 text-[#112A1F] -translate-y-0.5" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="space-y-2.5"
          >
            <h1 className="text-[28px] font-bold text-[var(--cw-ink)] leading-[1.15]">
              Eat better. Know your food. Build better habits.
            </h1>
            <p className="text-sm text-[var(--cw-ink-muted)] leading-relaxed">
              Your everyday Nigerian food guide, helping you make smarter food choices one meal at a time.
            </p>
            <p className="text-xs font-semibold text-[#144D36] dark:text-[#4ADE80]">
              Fast meal tracking · Hydration streaks · Private & offline
            </p>
          </motion.div>

          {showPrivacyInfo && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3.5 text-left text-xs text-[var(--cw-ink-muted)] space-y-1.5"
            >
              <p className="font-bold text-[var(--cw-ink)]">Private, offline & educational</p>
              <p>
                Your profile and logs stay stored locally on your device. Estimates are educational guides, not medical prescriptions.
              </p>
            </motion.div>
          )}
        </div>

        {/* Bottom Action Zone */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.18 }}
          className="relative z-10 max-w-[360px] w-full mx-auto space-y-3"
        >
          <label className="flex items-center justify-center gap-2 text-xs text-[var(--cw-ink-muted)] cursor-pointer select-none">
            <button
              type="button"
              role="checkbox"
              aria-checked={accepted}
              onClick={() => setAccepted((v) => !v)}
              className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                accepted
                  ? 'bg-[#144D36] border-[#144D36] text-white'
                  : 'bg-[var(--cw-surface)] border-[var(--cw-border)]'
              }`}
            >
              {accepted && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
            </button>
            <span>Local-only storage & educational estimate notice</span>
          </label>

          <AnimatedPrimaryButton
            disabled={!accepted}
            onClick={() => acceptConsent()}
            variant="yellow"
          >
            <span>Let’s get started</span>
            <ArrowRight className="w-4 h-4" />
          </AnimatedPrimaryButton>
        </motion.div>
      </div>
    </MotionConfig>
  );
};
