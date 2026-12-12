import React from 'react';
import { motion } from 'motion/react';

interface MacroCardsGridProps {
  proteinG: number;
  proteinTargetG: number;
  carbsG: number;
  carbsTargetG: number;
  fatG: number;
  fatTargetG: number;
}

interface MacroConfig {
  key: 'protein' | 'carbs' | 'fat';
  label: string;
  consumed: number;
  target: number;
  surfaceClass: string;
  barTrackClass: string;
  barFillClass: string;
  accentTextClass: string;
  icon: React.ReactNode;
}

export const MacroCardsGrid: React.FC<MacroCardsGridProps> = ({
  proteinG,
  proteinTargetG,
  carbsG,
  carbsTargetG,
  fatG,
  fatTargetG,
}) => {
  const macros: MacroConfig[] = [
    {
      key: 'protein',
      label: 'Protein',
      consumed: Math.round(proteinG),
      target: Math.max(1, Math.round(proteinTargetG)),
      surfaceClass:
        'bg-[#EFF6F1] dark:bg-[#142D21] border-[#144D36]/12 dark:border-[#4ADE80]/15',
      barTrackClass: 'bg-[#144D36]/12 dark:bg-white/10',
      barFillClass: 'bg-[#144D36] dark:bg-[#4ADE80]',
      accentTextClass: 'text-[#144D36] dark:text-[#4ADE80]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
          <path
            d="M12 3C7.5 3 4 7.5 4 12.5C4 16.6 7.4 20 12 20C16.6 20 20 16.6 20 12.5C20 7.5 16.5 3 12 3Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="12" cy="13" r="3" fill="currentColor" opacity="0.45" />
        </svg>
      ),
    },
    {
      key: 'carbs',
      label: 'Carbs',
      consumed: Math.round(carbsG),
      target: Math.max(1, Math.round(carbsTargetG)),
      surfaceClass:
        'bg-[#FDF7E6] dark:bg-[#272213] border-[#D97706]/15 dark:border-[#FACC15]/15',
      barTrackClass: 'bg-[#D97706]/15 dark:bg-white/10',
      barFillClass: 'bg-[#D97706] dark:bg-[#FACC15]',
      accentTextClass: 'text-[#B45309] dark:text-[#FACC15]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
          <path
            d="M4 12H20C20 16.4 16.4 20 12 20C7.6 20 4 16.4 4 12Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8 8C8 6.5 9 5.5 9 4M12 8C12 6.5 13 5.5 13 4M16 8C16 6.5 17 5.5 17 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      key: 'fat',
      label: 'Fat',
      consumed: Math.round(fatG),
      target: Math.max(1, Math.round(fatTargetG)),
      surfaceClass:
        'bg-[#FDF1EB] dark:bg-[#291B14] border-[#EA580C]/15 dark:border-[#FB923C]/15',
      barTrackClass: 'bg-[#EA580C]/14 dark:bg-white/10',
      barFillClass: 'bg-[#EA580C] dark:bg-[#FB923C]',
      accentTextClass: 'text-[#C2410C] dark:text-[#FB923C]',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
          <path
            d="M12 3.5C12 3.5 6 10.2 6 14.5C6 17.8 8.7 20.5 12 20.5C15.3 20.5 18 17.8 18 14.5C18 10.2 12 3.5 12 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="14.5" r="2.2" fill="currentColor" opacity="0.45" />
        </svg>
      ),
    },
  ];

  return (
    <section aria-label="Macronutrients" className="grid grid-cols-3 gap-2.5">
      {macros.map((m, idx) => {
        const pct = Math.min(100, Math.round((m.consumed / m.target) * 100));
        const hasIntake = m.consumed > 0;

        return (
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className={`rounded-2xl border p-3 flex flex-col justify-between gap-2.5 ${m.surfaceClass}`}
          >
            <div className="flex items-center justify-between gap-1">
              <div className={`flex items-center gap-1 min-w-0 ${m.accentTextClass}`}>
                <span className="shrink-0">{m.icon}</span>
                <span className="text-[11px] font-bold truncate">{m.label}</span>
              </div>
              <span className="text-[10px] font-bold tabular-nums text-[var(--cw-ink-muted)] shrink-0">
                {pct}%
              </span>
            </div>

            <div className="flex items-baseline gap-1 min-w-0">
              <span className="text-lg font-bold tabular-nums text-[var(--cw-ink)] leading-none">
                {m.consumed}
              </span>
              <span className="text-[11px] font-medium tabular-nums text-[var(--cw-ink-muted)] truncate">
                /{m.target}g
              </span>
            </div>

            <div className="space-y-1">
              <div className={`h-1.5 rounded-full overflow-hidden ${m.barTrackClass}`}>
                <motion.div
                  className={`h-full rounded-full ${m.barFillClass}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${hasIntake ? Math.max(6, pct) : 0}%` }}
                  transition={{ duration: 0.55, delay: 0.08 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <p className="text-[10px] text-[var(--cw-ink-muted)] tabular-nums truncate">
                {hasIntake
                  ? `${Math.max(0, m.target - m.consumed)}g left`
                  : 'Ready to track'}
              </p>
            </div>
          </motion.div>
        );
      })}
    </section>
  );
};
