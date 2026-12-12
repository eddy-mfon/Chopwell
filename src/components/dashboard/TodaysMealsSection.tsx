import React from 'react';
import { Coffee, Moon, Plus, Sun, Utensils } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FoodLogEntry, MealType } from '../../types/models';

interface TodaysMealsSectionProps {
  dayFoodLogs: FoodLogEntry[];
  mealTotals: Record<MealType, { calories: number; count: number }>;
}

const MEAL_ROWS: { type: MealType; icon: React.FC<{ className?: string }> }[] = [
  { type: 'Breakfast', icon: Coffee },
  { type: 'Lunch', icon: Sun },
  { type: 'Dinner', icon: Moon },
  { type: 'Snacks', icon: Utensils },
];

export const TodaysMealsSection: React.FC<TodaysMealsSectionProps> = ({
  dayFoodLogs,
  mealTotals,
}) => {
  const navigate = useNavigate();

  return (
    <section aria-label="Today's meals" className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-[var(--cw-ink)]">Today’s meals</h2>
        <button
          type="button"
          onClick={() => navigate('/log')}
          className="text-xs font-bold text-[#144D36] dark:text-[#4ADE80] hover:underline whitespace-nowrap"
        >
          View all
        </button>
      </div>

      <div className="rounded-[24px] bg-[var(--cw-surface)] border border-[var(--cw-border)] divide-y divide-[var(--cw-border)] overflow-hidden">
        {MEAL_ROWS.map(({ type, icon: Icon }) => {
          const mealData = mealTotals[type];
          const entries = dayFoodLogs.filter((e) => e.mealType === type);
          const previewNames = entries
            .slice(0, 2)
            .map((e) => e.foodName)
            .join(', ');
          const extraCount = entries.length > 2 ? ` +${entries.length - 2}` : '';

          return (
            <button
              key={type}
              type="button"
              onClick={() => navigate(`/log?meal=${type}`)}
              className="w-full min-h-[62px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--cw-bg)]/60 active:bg-[var(--cw-bg)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    mealData.count > 0
                      ? 'bg-[#144D36] text-[#FACC15]'
                      : 'bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#4ADE80]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[var(--cw-ink)]">{type}</p>
                  <p className="text-xs text-[var(--cw-ink-muted)] truncate">
                    {mealData.count > 0 ? `${previewNames}${extraCount}` : 'Tap + to add food'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {mealData.count > 0 && (
                  <span className="text-xs font-bold tabular-nums text-[var(--cw-ink)]">
                    {mealData.calories} kcal
                  </span>
                )}
                <span className="w-8 h-8 rounded-full bg-[var(--cw-bg)] border border-[var(--cw-border)] flex items-center justify-center text-[#144D36] dark:text-[#4ADE80]">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
