import React from 'react';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';

interface IllustratedOptionProps {
  selected: boolean;
  onSelect: () => void;
  title: string;
  subtitle: string;
  illustration: React.ReactNode;
  index?: number;
}

export const IllustratedOption: React.FC<IllustratedOptionProps> = ({
  selected,
  onSelect,
  title,
  subtitle,
  illustration,
  index = 0,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, scale: selected ? 1.015 : 1 }}
      whileTap={{ scale: 0.98 }}
      transition={{
        opacity: { duration: 0.2, delay: index * 0.045 },
        y: { duration: 0.22, delay: index * 0.045, ease: [0.16, 1, 0.3, 1] },
        scale: { type: 'spring', stiffness: 420, damping: 28 },
      }}
      className={`w-full min-h-[72px] p-3.5 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-colors ${
        selected
          ? 'border-[#144D36] dark:border-[#FACC15] bg-[#E5F2EA]/85 dark:bg-[#193A2B] shadow-md'
          : 'border-[var(--cw-border)] bg-[var(--cw-surface)] hover:bg-[var(--cw-surface-muted)]/50'
      }`}
    >
      <motion.div
        animate={selected ? { scale: [1, 1.12, 1], rotate: [0, 4, 0] } : { scale: 1, rotate: 0 }}
        transition={{ duration: 0.28 }}
        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
          selected
            ? 'bg-[#FACC15] text-[#112A1F] shadow-xs'
            : 'bg-[#F5EFE2] dark:bg-[#1F352A] text-[#144D36] dark:text-[#4ADE80]'
        }`}
      >
        {illustration}
      </motion.div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[var(--cw-ink)]">{title}</p>
        <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">{subtitle}</p>
      </div>
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
          selected
            ? 'bg-[#144D36] text-white dark:bg-[#FACC15] dark:text-[#112A1F]'
            : 'border-2 border-[var(--cw-border)]'
        }`}
      >
        {selected && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
          >
            <Check className="w-3.5 h-3.5" strokeWidth={3} />
          </motion.span>
        )}
      </div>
    </motion.button>
  );
};
