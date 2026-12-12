import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { calculateFoodPortionNutrients } from '../engine/nutrition';
import { useChopwellStore } from '../store/useChopwellStore';
import { CompositeMealItem, MealType } from '../types/models';
import { searchFoods } from '../utils/search';

interface CompositeMealModalProps {
  onClose: () => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const CompositeMealModal: React.FC<CompositeMealModalProps> = ({ onClose }) => {
  const foods = useChopwellStore((s) => s.foods);
  const saveCompositeMeal = useChopwellStore((s) => s.saveCompositeMeal);
  const logCompositeMeal = useChopwellStore((s) => s.logCompositeMeal);

  const [mealName, setMealName] = useState('');
  const [mealType, setMealType] = useState<MealType>('Lunch');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<CompositeMealItem[]>([]);
  const [saveAsFavourite, setSaveAsFavourite] = useState(true);
  const [error, setError] = useState('');

  const matchingFoods = useMemo(() => searchFoods(foods, query).slice(0, 8), [foods, query]);

  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => ({
        calories: acc.calories + item.calories,
        protein: Number((acc.protein + item.protein).toFixed(1)),
        carbs: Number((acc.carbs + item.carbs).toFixed(1)),
        fat: Number((acc.fat + item.fat).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [items]);

  const addItem = (foodId: string) => {
    const food = foods.find((f) => f.id === foodId);
    if (!food || food.portions.length === 0) return;
    const defaultPortion = food.portions[0];
    const calc = calculateFoodPortionNutrients(
      food,
      defaultPortion.id,
      1,
      food.defaultPreparation
    );
    setItems((prev) => [
      ...prev,
      {
        foodId: food.id,
        foodName: food.name,
        portionId: defaultPortion.id,
        portionLabel: calc.portionLabel,
        quantity: 1,
        preparation: food.defaultPreparation,
        grams: calc.grams,
        calories: calc.calories,
        protein: calc.protein,
        carbs: calc.carbs,
        fat: calc.fat,
      },
    ]);
    setQuery('');
    setError('');
  };

  const updateItemPortion = (idx: number, portionId: string) => {
    const item = items[idx];
    const food = foods.find((f) => f.id === item.foodId);
    if (!food) return;
    const calc = calculateFoodPortionNutrients(food, portionId, item.quantity, item.preparation);
    setItems((prev) =>
      prev.map((it, i) =>
        i === idx
          ? {
              ...it,
              portionId,
              portionLabel: calc.portionLabel,
              grams: calc.grams,
              calories: calc.calories,
              protein: calc.protein,
              carbs: calc.carbs,
              fat: calc.fat,
            }
          : it
      )
    );
  };

  const handleSaveAndLog = async () => {
    if (items.length < 2) {
      setError('Add at least 2 foods to build a composite meal.');
      return;
    }
    const finalName =
      mealName.trim() || items.map((i) => i.foodName.split(' ')[0]).join(' + ');

    const saved = await saveCompositeMeal({
      name: finalName,
      items,
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalCarbs: totals.carbs,
      totalFat: totals.fat,
      isFavourite: saveAsFavourite,
    });
    await logCompositeMeal(saved, mealType);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Composite meal builder"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center"
    >
      <div className="w-full max-w-[430px] max-h-[90vh] bg-[var(--cw-surface)] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border border-[var(--cw-border)] shadow-2xl">
        <div className="px-5 py-4 border-b border-[var(--cw-border)] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--cw-ink)]">Build Composite Meal</h2>
            <p className="text-xs text-[var(--cw-ink-muted)]">
              Combine Nigerian dishes like Eba + Egusi + Beef
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close composite meal builder"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--cw-surface-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div>
            <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
              Combo Name
            </label>
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="e.g. Jollof + Dodo + Grilled Chicken"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
              Search & Add Foods
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search rice, eba, egusi, dodo, chicken..."
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm"
            />
            <div className="mt-2 max-h-36 overflow-y-auto space-y-1">
              {matchingFoods.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => addItem(food.id)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[var(--cw-bg)] hover:bg-[var(--cw-primary-soft)] flex items-center justify-between text-left text-xs transition-colors"
                >
                  <span className="font-semibold text-[var(--cw-ink)] truncate">{food.name}</span>
                  <span className="flex items-center gap-1 text-[#144D36] dark:text-[#4ADE80] font-bold shrink-0">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </span>
                </button>
              ))}
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--cw-ink)]">
                  Selected Items ({items.length})
                </span>
                <span className="text-xs font-bold tabular-nums text-[#144D36] dark:text-[#4ADE80]">
                  {totals.calories} kcal total
                </span>
              </div>
              {items.map((item, idx) => {
                const food = foods.find((f) => f.id === item.foodId);
                return (
                  <div
                    key={`${item.foodId}-${idx}`}
                    className="rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--cw-ink)] truncate">
                        {item.foodName}
                      </p>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove ${item.foodName}`}
                        className="p-1.5 text-[var(--cw-ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {food && (
                        <select
                          value={item.portionId}
                          onChange={(e) => updateItemPortion(idx, e.target.value)}
                          className="flex-1 min-h-[38px] px-2.5 rounded-xl bg-[var(--cw-surface)] border border-[var(--cw-border)] text-xs"
                        >
                          {food.portions.map((por) => (
                            <option key={por.id} value={por.id}>
                              {por.label} (~{por.grams}g)
                            </option>
                          ))}
                        </select>
                      )}
                      <span className="text-xs font-bold tabular-nums text-[var(--cw-ink)] shrink-0">
                        {item.calories} kcal
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1.5">
              Log as Meal
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {MEAL_TYPES.map((mt) => (
                <button
                  key={mt}
                  type="button"
                  onClick={() => setMealType(mt)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                    mealType === mt
                      ? 'bg-[#FACC15] text-[#112A1F] font-bold'
                      : 'bg-[var(--cw-bg)] border border-[var(--cw-border)] text-[var(--cw-ink-muted)]'
                  }`}
                >
                  {mt}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[var(--cw-ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={saveAsFavourite}
              onChange={(e) => setSaveAsFavourite(e.target.checked)}
              className="w-4 h-4 accent-[#144D36]"
            />
            <span>Save this combination to Favourite Meals for 1-tap logging</span>
          </label>
        </div>

        <div className="p-4 border-t border-[var(--cw-border)]">
          <button
            type="button"
            onClick={handleSaveAndLog}
            className="w-full min-h-[48px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm transition-colors"
          >
            Save & Log Meal · {totals.calories} kcal
          </button>
        </div>
      </div>
    </div>
  );
};
