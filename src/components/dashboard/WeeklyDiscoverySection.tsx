import React, { useMemo } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Food, FoodLogEntry } from '../../types/models';
import { formatDisplayDate, getLagosDateString, getRecentLagosDates } from '../../utils/date';

interface WeeklyDiscoverySectionProps {
  foods: Food[];
  foodLogs: FoodLogEntry[];
  selectedDate: string;
}

const DISCOVERY_IDS = ['moi-moi', 'ofada-rice', 'efo-riro', 'okpa', 'suya', 'akara', 'ugba'];

export const WeeklyDiscoverySection: React.FC<WeeklyDiscoverySectionProps> = ({
  foods,
  foodLogs,
  selectedDate,
}) => {
  const navigate = useNavigate();
  const today = getLagosDateString();
  const weekDates = useMemo(() => getRecentLagosDates(7, today), [today]);

  const loggedDateSet = useMemo(() => new Set(foodLogs.map((f) => f.date)), [foodLogs]);
  const loggedDaysThisWeek = weekDates.filter((d) => loggedDateSet.has(d)).length;

  const spotlightFood = useMemo(() => {
    const todayIds = new Set(foodLogs.filter((f) => f.date === selectedDate).map((f) => f.foodId));
    const candidates = foods.filter((f) => DISCOVERY_IDS.includes(f.id) && !todayIds.has(f.id));
    const pool = candidates.length > 0 ? candidates : foods;
    if (pool.length === 0) return null;
    const daySeed = Number(selectedDate.slice(-2)) || 1;
    return pool[daySeed % pool.length];
  }, [foods, foodLogs, selectedDate]);

  const spotlightPortion = spotlightFood?.portions[0];
  const spotlightKcal = spotlightFood
    ? Math.round((spotlightFood.nutrientsPer100g.calories * (spotlightPortion?.grams ?? 100)) / 100)
    : 0;

  return (
    <section aria-label="Weekly preview and food discovery" className="space-y-3">
      {/* Compact 7-day consistency bar */}
      <button
        type="button"
        onClick={() => navigate('/progress')}
        className="w-full rounded-[22px] bg-[var(--cw-surface)] border border-[var(--cw-border)] p-4 flex items-center justify-between gap-3 text-left hover:border-[#144D36]/30 transition-colors"
      >
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-bold text-[var(--cw-ink)]">7-day rhythm</p>
          <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums">
            {loggedDaysThisWeek} of 7 days logged
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {weekDates.map((d) => {
            const active = loggedDateSet.has(d);
            const isToday = d === today;
            const dayInitial = formatDisplayDate(d).slice(0, 1);
            return (
              <div key={d} className="flex flex-col items-center gap-1">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                    active
                      ? 'bg-[#144D36] text-[#FACC15]'
                      : isToday
                        ? 'border-2 border-[#144D36] dark:border-[#FACC15] text-[var(--cw-ink)]'
                        : 'bg-[var(--cw-bg)] border border-[var(--cw-border)] text-[var(--cw-ink-muted)]'
                  }`}
                >
                  {dayInitial}
                </span>
              </div>
            );
          })}
        </div>
      </button>

      {/* Nigerian Food Discovery Spotlight */}
      {spotlightFood && (
        <button
          type="button"
          onClick={() => navigate(`/log?search=${encodeURIComponent(spotlightFood.name)}`)}
          className="w-full rounded-[22px] bg-[#F5EFE2] dark:bg-[#172C21] border border-[var(--cw-border)] p-3.5 flex items-center justify-between gap-3 text-left hover:border-[#144D36]/30 active:scale-[0.99] transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#144D36] text-[#FACC15] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#144D36] dark:text-[#4ADE80]">
                Try something local today
              </p>
              <p className="text-sm font-bold text-[var(--cw-ink)] truncate">
                {spotlightFood.name}
              </p>
              <p className="text-[11px] text-[var(--cw-ink-muted)] tabular-nums truncate">
                {spotlightKcal} kcal · {spotlightPortion?.label}
              </p>
            </div>
          </div>

          <span className="w-8 h-8 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center text-[var(--cw-ink)] shrink-0">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      )}
    </section>
  );
};
