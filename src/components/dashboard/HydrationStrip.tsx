import React from 'react';
import { Droplets, Plus } from 'lucide-react';
import { motion } from 'motion/react';

interface HydrationStripProps {
  totalWaterMl: number;
  waterTargetMl: number;
  onLogWater: (label: string, amountMl: number) => void;
}

export const HydrationStrip: React.FC<HydrationStripProps> = ({
  totalWaterMl,
  waterTargetMl,
  onLogWater,
}) => {
  const safeTarget = Math.max(500, waterTargetMl);
  const pct = Math.min(100, Math.round((totalWaterMl / safeTarget) * 100));

  return (
    <section
      aria-label="Hydration tracker"
      className="rounded-[24px] bg-[var(--cw-surface)] border border-[var(--cw-border)] p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#E0F2FE] dark:bg-[#132C3A] text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
            <Droplets className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--cw-ink)]">Hydration</p>
            <p className="text-xs text-[var(--cw-ink-muted)] tabular-nums truncate">
              <strong className="text-[var(--cw-ink)]">{totalWaterMl.toLocaleString()}</strong> /{' '}
              {safeTarget.toLocaleString()} ml · {pct}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onLogWater('Cup', 250)}
            className="min-h-[38px] px-3 rounded-full bg-[var(--cw-bg)] border border-[var(--cw-border)] text-xs font-semibold text-[var(--cw-ink)] hover:bg-[var(--cw-primary-soft)] active:scale-95 transition-all inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>Cup</span>
          </button>
          <button
            type="button"
            onClick={() => onLogWater('Pure water sachet', 500)}
            className="min-h-[38px] px-3 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold active:scale-95 transition-all inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3 h-3" strokeWidth={2.5} />
            <span>Sachet</span>
          </button>
        </div>
      </div>

      <div className="h-2 rounded-full bg-[#E0F2FE] dark:bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#144D36] dark:from-[#38BDF8] dark:to-[#4ADE80]"
          initial={false}
          animate={{ width: `${totalWaterMl > 0 ? Math.max(5, pct) : 0}%` }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </section>
  );
};
