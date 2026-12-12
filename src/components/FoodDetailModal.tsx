import React, { useMemo, useState } from 'react';
import { Heart, Info, Minus, Plus, X } from 'lucide-react';
import { calculateFoodPortionNutrients } from '../engine/nutrition';
import { useChopwellStore } from '../store/useChopwellStore';
import { CookingMethod, Food, FoodLogEntry, MealType } from '../types/models';

interface FoodDetailModalProps {
  food: Food;
  initialMealType?: MealType;
  editingEntry?: FoodLogEntry;
  onClose: () => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  food,
  initialMealType = 'Lunch',
  editingEntry,
  onClose,
}) => {
  const selectedDate = useChopwellStore((s) => s.selectedDate);
  const logFoodEntry = useChopwellStore((s) => s.logFoodEntry);
  const updateFoodLogEntry = useChopwellStore((s) => s.updateFoodLogEntry);
  const toggleFavouriteFood = useChopwellStore((s) => s.toggleFavouriteFood);

  const [portionId, setPortionId] = useState<string>(
    editingEntry?.portionId ?? food.portions[0]?.id ?? 'default'
  );
  const [quantity, setQuantity] = useState<number>(editingEntry?.quantity ?? 1);
  const [preparation, setPreparation] = useState<CookingMethod>(
    editingEntry?.preparation ?? food.defaultPreparation
  );
  const [mealType, setMealType] = useState<MealType>(editingEntry?.mealType ?? initialMealType);
  const [saving, setSaving] = useState(false);

  const computed = useMemo(
    () => calculateFoodPortionNutrients(food, portionId, quantity, preparation),
    [food, portionId, quantity, preparation]
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingEntry) {
        await updateFoodLogEntry({
          ...editingEntry,
          mealType,
          preparation,
          portionId,
          portionLabel: computed.portionLabel,
          quantity,
          grams: computed.grams,
          calories: computed.calories,
          protein: computed.protein,
          carbs: computed.carbs,
          fat: computed.fat,
          fibre: computed.fibre,
        });
      } else {
        await logFoodEntry({
          date: selectedDate,
          mealType,
          foodId: food.id,
          foodName: food.name,
          category: food.category,
          preparation,
          portionId,
          portionLabel: computed.portionLabel,
          quantity,
          grams: computed.grams,
          calories: computed.calories,
          protein: computed.protein,
          carbs: computed.carbs,
          fat: computed.fat,
          fibre: computed.fibre,
          confidence: food.confidence,
        });
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={food.name}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center"
    >
      <div className="w-full max-w-[430px] max-h-[90vh] bg-[var(--cw-surface)] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border border-[var(--cw-border)] shadow-2xl">
        <div className="w-10 h-1.5 bg-[var(--cw-surface-muted)] rounded-full mx-auto mt-3 sm:hidden" />

        <div className="px-5 pt-4 pb-3 border-b border-[var(--cw-border)] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[var(--cw-ink-muted)] font-medium">
              {food.category} · {food.confidence}
            </p>
            <h2 className="text-xl font-bold text-[var(--cw-ink)] mt-0.5 leading-snug">
              {food.name}
            </h2>
            {food.aliases.length > 0 && (
              <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">
                Also called: {food.aliases.map((a) => a.label).join(', ')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavouriteFood(food.id)}
              aria-label={food.isFavourite ? 'Remove from favourites' : 'Save to favourites'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--cw-surface-muted)] transition-colors"
            >
              <Heart
                className={`w-5 h-5 ${
                  food.isFavourite ? 'fill-[#EAB308] text-[#EAB308]' : 'text-[var(--cw-ink-muted)]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close food details"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--cw-surface-muted)] transition-colors"
            >
              <X className="w-5 h-5 text-[var(--cw-ink)]" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Live Macro Summary */}
          <div className="rounded-2xl bg-[#144D36] text-white p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs text-white/80">Estimated total ({computed.grams}g)</p>
                <p className="text-3xl font-bold tabular-nums mt-0.5">
                  {computed.calories} <span className="text-sm font-medium text-white/80">kcal</span>
                </p>
              </div>
              <div className="text-right text-xs text-white/80 tabular-nums space-y-0.5">
                <p>Protein: <strong className="text-white">{computed.protein}g</strong></p>
                <p>Carbs: <strong className="text-white">{computed.carbs}g</strong></p>
                <p>Fat: <strong className="text-white">{computed.fat}g</strong></p>
                <p>
                  Fibre:{' '}
                  <strong className="text-white">
                    {computed.fibre !== undefined ? `${computed.fibre}g` : 'N/A'}
                  </strong>
                </p>
              </div>
            </div>
          </div>

          {/* Portion Selector */}
          <div>
            <label className="block text-sm font-bold text-[var(--cw-ink)] mb-2">
              Nigerian Portion Size
            </label>
            <div className="grid grid-cols-1 gap-2">
              {food.portions.map((por) => {
                const active = por.id === portionId;
                return (
                  <button
                    key={por.id}
                    type="button"
                    onClick={() => setPortionId(por.id)}
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'border-[#144D36] bg-[var(--cw-primary-soft)] text-[var(--cw-ink)] font-semibold'
                        : 'border-[var(--cw-border)] bg-[var(--cw-bg)] text-[var(--cw-ink)] hover:bg-[var(--cw-surface-muted)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm truncate">{por.label}</p>
                      {por.description && (
                        <p className="text-xs text-[var(--cw-ink-muted)] truncate">{por.description}</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[var(--cw-ink-muted)] shrink-0">
                      ~{por.grams}g
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper */}
          <div className="flex items-center justify-between rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] px-4 py-2.5">
            <span className="text-sm font-bold text-[var(--cw-ink)]">How many portions?</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(0.5, Number((q - 0.5).toFixed(1))))}
                aria-label="Decrease portion quantity"
                className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center hover:bg-[var(--cw-surface-muted)]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-base font-bold tabular-nums w-10 text-center">{quantity}x</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, Number((q + 0.5).toFixed(1))))}
                aria-label="Increase portion quantity"
                className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center hover:bg-[var(--cw-surface-muted)]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Cooking Method */}
          {food.availablePreparations.length > 1 && (
            <div>
              <label className="block text-sm font-bold text-[var(--cw-ink)] mb-2">
                Cooking / Oil Method
              </label>
              <div className="flex flex-wrap gap-2">
                {food.availablePreparations.map((method) => {
                  const active = method === preparation;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPreparation(method)}
                      className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#144D36] text-white'
                          : 'bg-[var(--cw-bg)] border border-[var(--cw-border)] text-[var(--cw-ink)] hover:bg-[var(--cw-surface-muted)]'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Meal Category */}
          <div>
            <label className="block text-sm font-bold text-[var(--cw-ink)] mb-2">
              Add to Meal
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {MEAL_TYPES.map((mt) => {
                const active = mt === mealType;
                return (
                  <button
                    key={mt}
                    type="button"
                    onClick={() => setMealType(mt)}
                    className={`min-h-[42px] px-2 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#FACC15] text-[#112A1F] font-bold'
                        : 'bg-[var(--cw-bg)] border border-[var(--cw-border)] text-[var(--cw-ink-muted)]'
                    }`}
                  >
                    {mt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transparency & Source */}
          <div className="rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] p-3.5 space-y-1.5 text-xs text-[var(--cw-ink-muted)]">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--cw-ink)]">
              <Info className="w-3.5 h-3.5 text-[#144D36] dark:text-[#4ADE80] shrink-0" />
              <span>Data confidence: {food.confidence}</span>
            </div>
            <p>{food.source}</p>
            {food.isStreetFoodOrRestaurant && (
              <p className="text-amber-700 dark:text-amber-300 font-medium">
                Street and restaurant servings vary widely in oil and portion size. Use this as a practical guide.
              </p>
            )}
            {food.notes && <p>{food.notes}</p>}
          </div>
        </div>

        <div className="p-4 border-t border-[var(--cw-border)] bg-[var(--cw-surface)]">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full min-h-[48px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm transition-colors disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : editingEntry
                ? `Update Entry · ${computed.calories} kcal`
                : `Log ${mealType} · ${computed.calories} kcal`}
          </button>
        </div>
      </div>
    </div>
  );
};
