import React from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface CalorieHeroCardProps {
  consumedCalories: number;
  targetCalories?: number;
  mealsLoggedCount: number;
  categoriesCount: number;
  isToday: boolean;
}

export const CalorieHeroCard: React.FC<CalorieHeroCardProps> = ({
  consumedCalories,
  targetCalories,
  mealsLoggedCount,
  categoriesCount,
  isToday,
}) => {
  const navigate = useNavigate();

  const hasLogs = mealsLoggedCount > 0 || consumedCalories > 0;
  const rawPct = targetCalories
    ? Math.round((consumedCalories / targetCalories) * 100)
    : Math.round((categoriesCount / 4) * 100);
  const ringPct = Math.min(100, Math.max(0, rawPct));

  const remaining = targetCalories ? targetCalories - consumedCalories : null;
  const isOver = remaining !== null && remaining < 0;
  const isComplete = targetCalories ? consumedCalories >= targetCalories && !isOver : categoriesCount >= 4;

  // Ring geometry
  const size = 104;
  const strokeWidth = 9;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (ringPct / 100) * circumference;

  const ringStroke = isOver ? '#FB923C' : isComplete ? '#4ADE80' : '#FACC15';

  const getContextMessage = () => {
    if (!hasLogs) {
      return isToday ? 'Log your first meal to start today' : 'No meals logged on this day';
    }
    if (!targetCalories) {
      return `${categoriesCount} of 4 Nigerian food groups logged`;
    }
    if (isOver) {
      return 'Nourished well above your daily guide';
    }
    if (rawPct >= 85) {
      return 'Right on pace for today';
    }
    if (rawPct >= 40) {
      return 'Steady energy through the day';
    }
    return 'Great start to your day';
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-[28px] bg-[#144D36] text-white p-5 shadow-md overflow-hidden"
    >
      {/* Subtle bespoke botanical leaf contour background art */}
      <svg
        viewBox="0 0 180 180"
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-10 w-44 h-44 text-white/[0.06]"
      >
        <path
          d="M90 160 C90 100 110 55 155 20 C110 25 65 45 45 90 C32 120 45 148 90 160 Z"
          fill="currentColor"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        {/* Left: Consumed, Target & Remaining */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold text-[#FACC15] tracking-wide">
              {targetCalories ? 'Daily energy balance' : 'Mindful food log'}
            </p>
            <p className="text-xs text-white/80 leading-snug">{getContextMessage()}</p>
          </div>

          <div className="flex items-baseline gap-1.5 pt-0.5">
            <span className="text-[34px] leading-none font-bold tabular-nums tracking-tight">
              {consumedCalories.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-white/75">kcal eaten</span>
          </div>

          {targetCalories ? (
            <div className="flex items-center gap-3 text-xs tabular-nums pt-1 text-white/85">
              <span>
                Target <strong className="text-white">{targetCalories.toLocaleString()}</strong>
              </span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              {remaining !== null && (
                <span className={isOver ? 'text-[#FED7AA] font-semibold' : ''}>
                  {isOver
                    ? `${Math.abs(remaining).toLocaleString()} over`
                    : `${remaining.toLocaleString()} left`}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-white/80 pt-1">
              <span className="tabular-nums">
                {mealsLoggedCount} meal{mealsLoggedCount === 1 ? '' : 's'}
              </span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>Tracking mode</span>
            </div>
          )}

          {!hasLogs && (
            <button
              type="button"
              onClick={() => navigate('/log')}
              className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              <span>Log a meal</span>
            </button>
          )}
        </div>

        {/* Right: Animated Circular Progress Ring */}
        <div className="relative w-[104px] h-[104px] shrink-0 flex items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth={strokeWidth}
              strokeDasharray={!hasLogs ? '4 6' : undefined}
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringStroke}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-bold tabular-nums leading-none text-white">
              {targetCalories ? `${rawPct}%` : `${categoriesCount}/4`}
            </span>
            <span className="text-[10px] font-medium text-white/70 mt-1">
              {targetCalories ? 'of target' : 'groups'}
            </span>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
