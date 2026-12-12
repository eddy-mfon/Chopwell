import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Sparkles } from 'lucide-react';
import { animate, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { computeLevelFromXP } from '../../engine/gamification/gamificationEngine';
import { formatDisplayDate, getLagosDateString, getTimeGreeting, shiftLagosDate } from '../../utils/date';
import { TopBarAvatar } from '../TopBarAvatar';

interface HomeHeaderProps {
  name: string;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  totalXP: number;
  mealStreak: number;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  name,
  selectedDate,
  onSelectDate,
  totalXP,
  mealStreak,
}) => {
  const navigate = useNavigate();
  const todayStr = getLagosDateString();
  const levelInfo = computeLevelFromXP(totalXP);

  const [displayXP, setDisplayXP] = useState(totalXP);
  const prevXPRef = useRef(totalXP);

  useEffect(() => {
    const startVal = prevXPRef.current;
    prevXPRef.current = totalXP;
    const controls = animate(startVal, totalXP, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayXP(Math.round(latest)),
    });
    return () => controls.stop();
  }, [totalXP]);

  const isToday = selectedDate === todayStr;

  return (
    <header className="space-y-3.5">
      {/* Row 1: Greeting + User Name + Avatar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--cw-ink-muted)] tracking-tight">
            {getTimeGreeting()},
          </p>
          <h1 className="font-display text-[26px] font-bold text-[var(--cw-ink)] leading-tight truncate">
            {name || 'Friend'}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Interactive Date Selector */}
          <div
            role="group"
            aria-label="Select date"
            className="flex items-center bg-[var(--cw-surface)] border border-[var(--cw-border)] rounded-full p-0.5 shadow-xs"
          >
            <button
              type="button"
              onClick={() => onSelectDate(shiftLagosDate(selectedDate, -1))}
              aria-label="Previous day"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] hover:bg-[var(--cw-bg)] active:scale-95 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(todayStr)}
              title={isToday ? 'Viewing today' : 'Jump back to today'}
              className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                isToday
                  ? 'text-[var(--cw-ink)]'
                  : 'text-[#144D36] dark:text-[#FACC15] hover:bg-[var(--cw-bg)]'
              }`}
            >
              {isToday ? 'Today' : formatDisplayDate(selectedDate)}
            </button>
            <button
              type="button"
              disabled={isToday}
              onClick={() => onSelectDate(shiftLagosDate(selectedDate, 1))}
              aria-label="Next day"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] hover:bg-[var(--cw-bg)] disabled:opacity-30 disabled:pointer-events-none active:scale-95 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <TopBarAvatar />
        </div>
      </div>

      {/* Row 2: Chopwell Level, XP Progress & Streak Identity Strip */}
      <button
        type="button"
        onClick={() => navigate('/progress?tab=habits')}
        className="w-full rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:border-[#144D36]/30 active:scale-[0.99] transition-all shadow-xs"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-xl bg-[#144D36] text-[#FACC15] flex items-center justify-center shrink-0 font-bold text-xs tabular-nums">
            L{levelInfo.levelIndex}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--cw-ink)] truncate">
                {levelInfo.levelTitle}
              </span>
              <span className="font-bold tabular-nums text-[#144D36] dark:text-[#FACC15] shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#EAB308]" />
                {displayXP.toLocaleString()} XP
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-[var(--cw-surface-muted)] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#144D36] to-[#FACC15]"
                initial={false}
                animate={{ width: `${Math.max(6, levelInfo.progressPercent)}%` }}
                transition={{ type: 'spring', stiffness: 220, damping: 26 }}
              />
            </div>
          </div>
        </div>

        <div className="pl-2.5 border-l border-[var(--cw-border)] flex items-center gap-1.5 shrink-0">
          <Flame
            className={`w-4 h-4 ${
              mealStreak > 0 ? 'text-[#EA580C] fill-[#FACC15]' : 'text-[var(--cw-ink-muted)]'
            }`}
          />
          <span className="text-xs font-bold tabular-nums text-[var(--cw-ink)] whitespace-nowrap">
            {mealStreak > 0 ? `${mealStreak}d` : '0d'}
          </span>
        </div>
      </button>
    </header>
  );
};
