import React from 'react';
import { motion } from 'motion/react';

interface OnboardingBackdropProps {
  step?: number;
  variant?: 'welcome' | 'wizard';
}

export const OnboardingBackdrop: React.FC<OnboardingBackdropProps> = ({
  step = 1,
  variant = 'wizard',
}) => {
  const shiftY = variant === 'welcome' ? 0 : (step - 1) * 14;
  const shiftX = variant === 'welcome' ? 0 : ((step % 2 === 0 ? 1 : -1) * 14);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft warm sunlit top-right radial wash */}
      <motion.div
        animate={{
          x: shiftX,
          y: -shiftY * 0.5,
          scale: variant === 'welcome' ? [1, 1.05, 1] : 1,
        }}
        transition={{
          duration: variant === 'welcome' ? 8 : 0.65,
          repeat: variant === 'welcome' ? Infinity : 0,
          ease: 'easeInOut',
        }}
        className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-radial from-[#FACC15]/28 via-[#FACC15]/10 to-transparent blur-2xl"
      />

      {/* Deep forest green organic botanical wash */}
      <motion.div
        animate={{
          x: -shiftX * 0.7,
          y: shiftY * 0.6,
        }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-radial from-[#144D36]/14 via-[#144D36]/5 to-transparent dark:from-[#4ADE80]/12 blur-2xl"
      />

      {/* Delicate concentric calabash ring art (top-left) */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute -top-12 -left-12 w-48 h-48 text-[#144D36]/[0.07] dark:text-[#4ADE80]/[0.08]"
        animate={{ rotate: step * 12 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 8" />
        <circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M100 28c14 18 14 38 0 54-14-16-14-36 0-54z"
          fill="currentColor"
          opacity="0.65"
        />
      </motion.svg>

      {/* Stylized floating ugu / cassava leaf sprig (right side) */}
      <motion.svg
        viewBox="0 0 120 160"
        className="absolute top-[28%] -right-6 w-28 h-36 text-[#144D36]/[0.07] dark:text-[#4ADE80]/[0.08]"
        animate={{ y: [0, -8, 0], rotate: [0, 3, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M65 145C65 95 72 52 98 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M72 95C42 92 26 70 30 48c20 4 40 20 42 47z"
          fill="currentColor"
        />
        <path
          d="M80 60c24-2 36-22 30-42-18 4-32 18-30 42z"
          fill="currentColor"
          opacity="0.7"
        />
        <path
          d="M67 125c-24-4-36-22-30-42 18 6 28 20 30 42z"
          fill="currentColor"
          opacity="0.55"
        />
      </motion.svg>

      {/* Bottom-right sunny geometric garnish */}
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute bottom-14 right-4 w-20 h-20 text-[#FACC15]/25 dark:text-[#FACC15]/15"
        animate={{ y: [0, 6, 0], rotate: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M50 10 L56 44 L90 50 L56 56 L50 90 L44 56 L10 50 L44 44 Z"
          fill="currentColor"
        />
      </motion.svg>
    </div>
  );
};
