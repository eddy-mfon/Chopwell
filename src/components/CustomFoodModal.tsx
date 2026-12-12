import React, { useState } from 'react';
import { X } from 'lucide-react';
import { FOOD_CATEGORIES } from '../data/nigerianFoods';
import { useChopwellStore } from '../store/useChopwellStore';
import { Food, FoodCategory, PortionUnit } from '../types/models';

interface CustomFoodModalProps {
  initialMode?: 'custom' | 'request';
  initialQuery?: string;
  onCreatedFood?: (food: Food) => void;
  onClose: () => void;
}

const UNITS: PortionUnit[] = [
  'plate',
  'wrap',
  'cup',
  'piece',
  'serving spoon',
  'sachet',
  'bottle',
  'small',
  'medium',
  'large',
];

export const CustomFoodModal: React.FC<CustomFoodModalProps> = ({
  initialMode = 'custom',
  initialQuery = '',
  onCreatedFood,
  onClose,
}) => {
  const createCustomFood = useChopwellStore((s) => s.createCustomFood);
  const submitFeedback = useChopwellStore((s) => s.submitFeedback);

  const [mode, setMode] = useState<'custom' | 'request'>(initialMode);
  const [name, setName] = useState(initialQuery);
  const [category, setCategory] = useState<FoodCategory>('Other common foods');
  const [portionLabel, setPortionLabel] = useState('1 Standard serving');
  const [unit, setUnit] = useState<PortionUnit>('plate');
  const [grams, setGrams] = useState('250');
  const [calories, setCalories] = useState('300');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [requestDetails, setRequestDetails] = useState('');
  const [error, setError] = useState('');

  const handleSubmitCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a food name.');
      return;
    }
    const g = Math.max(10, Number(grams) || 100);
    const calTotal = Math.max(0, Number(calories) || 0);
    const pTotal = Math.max(0, Number(protein) || 0);
    const cTotal = Math.max(0, Number(carbs) || 0);
    const fTotal = Math.max(0, Number(fat) || 0);

    const factor = 100 / g;
    const food = await createCustomFood({
      name: name.trim(),
      aliases: [],
      category,
      nutrientsPer100g: {
        calories: Math.round(calTotal * factor),
        protein: Number((pTotal * factor).toFixed(1)),
        carbs: Number((cTotal * factor).toFixed(1)),
        fat: Number((fTotal * factor).toFixed(1)),
      },
      portions: [
        {
          id: `custom-${Date.now()}`,
          label: portionLabel.trim() || `1 ${unit}`,
          unit,
          grams: g,
        },
      ],
      defaultPreparation: 'Normal oil',
      availablePreparations: ['Normal oil', 'Boiled', 'Fried', 'Grilled'],
      notes: 'User-entered nutrition values.',
    });

    onCreatedFood?.(food);
    onClose();
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please tell us the name of the Nigerian food.');
      return;
    }
    await submitFeedback('missing_food', name.trim(), requestDetails.trim());
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Custom food or missing food request"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center"
    >
      <div className="w-full max-w-[430px] max-h-[90vh] bg-[var(--cw-surface)] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden border border-[var(--cw-border)] shadow-2xl">
        <div className="px-5 py-4 border-b border-[var(--cw-border)] flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--cw-ink)]">
            {mode === 'custom' ? 'Create Custom Food' : 'Request Missing Food'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[var(--cw-surface-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)]">
            <button
              type="button"
              onClick={() => {
                setMode('custom');
                setError('');
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                mode === 'custom'
                  ? 'bg-[#144D36] text-white'
                  : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)]'
              }`}
            >
              Add Custom Food
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('request');
                setError('');
              }}
              className={`min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                mode === 'request'
                  ? 'bg-[#144D36] text-white'
                  : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)]'
              }`}
            >
              Request Missing Food
            </button>
          </div>
        </div>

        {mode === 'custom' ? (
          <form onSubmit={handleSubmitCustom} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <div>
              <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                Food Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Beans and Corn (Adalu)"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FoodCategory)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Portion Unit
                </label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as PortionUnit)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Portion Label
                </label>
                <input
                  type="text"
                  value={portionLabel}
                  onChange={(e) => setPortionLabel(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Est. Weight (grams)
                </label>
                <input
                  type="number"
                  min={10}
                  value={grams}
                  onChange={(e) => setGrams(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums text-[var(--cw-ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                Estimated Calories for this Portion (kcal)
              </label>
              <input
                type="number"
                min={0}
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums text-[var(--cw-ink)]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Protein (g, opt)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Carbs (g, opt)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[var(--cw-ink-muted)] mb-1">
                  Fat (g, opt)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm tabular-nums"
                />
              </div>
            </div>

            <p className="text-xs text-[var(--cw-ink-muted)]">
              Saved items are clearly labelled User-provided so you can tell them apart from source-based entries.
            </p>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm transition-colors"
            >
              Save Custom Food
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmitRequest} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
            <p className="text-sm text-[var(--cw-ink-muted)]">
              Missing a Nigerian dish, local snack, or regional soup? Log a request so it can be prioritized in future food database updates.
            </p>
            <div>
              <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                Dish or Drink Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Abacha, Tuwo Masara, Kilishi, Masa"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--cw-ink-muted)] mb-1">
                How is it usually served? (optional)
              </label>
              <textarea
                rows={3}
                value={requestDetails}
                onChange={(e) => setRequestDetails(e.target.value)}
                placeholder="Common portion size, local name, or typical ingredients..."
                className="w-full p-3.5 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
              />
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-[#144D36] hover:bg-[#0D3827] text-white font-bold text-sm transition-colors"
            >
              Save Food Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
