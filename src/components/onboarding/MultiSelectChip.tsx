import React from 'react';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';

interface MultiSelectChipProps {
  selected: boolean;
  onToggle: () => void;
  label: string;
  icon: React.ReactNode;
  sublabel?: string;
  index?: number;
}

export const MultiSelectChip: React.FC<MultiSelectChipProps> = ({
  selected,
  onToggle,
  label,
  icon,
  sublabel,
  index = 0,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: selected ? 1.02 : 1, y: 0 }}
      whileTap={{ scale: 0.95 }}
      transition={{
        opacity: { duration: 0.18, delay: index * 0.03 },
        y: { duration: 0.2, delay: index * 0.03, ease: [0.16, 1, 0.3, 1] },
        scale: { type: 'spring', stiffness: 420, damping: 26 },
      }}
      className={`relative min-h-[82px] p-3 rounded-2xl border-2 text-left flex flex-col justify-between transition-colors ${
        selected
          ? 'border-[#144D36] dark:border-[#FACC15] bg-[#E5F2EA]/85 dark:bg-[#193A2B] shadow-sm'
          : 'border-[var(--cw-border)] bg-[var(--cw-surface)] hover:bg-[var(--cw-surface-muted)]/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2 w-full">
        <motion.div
          animate={selected ? { rotate: [0, -8, 6, 0], scale: [1, 1.12, 1] } : { rotate: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            selected
              ? 'bg-[#FACC15] text-[#112A1F]'
              : 'bg-[var(--cw-bg)] text-[#144D36] dark:text-[#4ADE80]'
          }`}
        >
          {icon}
        </motion.div>
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
            selected
              ? 'bg-[#144D36] text-white dark:bg-[#FACC15] dark:text-[#112A1F]'
              : 'border border-[var(--cw-border)]'
          }`}
        >
          {selected && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 20 }}
            >
              <Check className="w-3 h-3" strokeWidth={3} />
            </motion.span>
          )}
        </span>
      </div>

      <div className="pt-2">
        <p className="text-xs font-bold text-[var(--cw-ink)] leading-tight">{label}</p>
        {sublabel && (
          <p className="text-[11px] text-[var(--cw-ink-muted)] mt-0.5 truncate">{sublabel}</p>
        )}
      </div>
    </motion.button>
  );
};
