import React, { useMemo, useState } from 'react';
import {
  Apple,
  Coffee,
  Cookie,
  Drumstick,
  Edit3,
  Layers,
  Leaf,
  Milk,
  Plus,
  RotateCcw,
  Search,
  Soup,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { CompositeMealModal } from '../components/CompositeMealModal';
import { CustomFoodModal } from '../components/CustomFoodModal';
import { FoodDetailModal } from '../components/FoodDetailModal';
import { TopBarAvatar } from '../components/TopBarAvatar';
import { FOOD_CATEGORIES } from '../data/nigerianFoods';
import { useChopwellStore } from '../store/useChopwellStore';
import { Food, FoodCategory, FoodLogEntry, MealType } from '../types/models';
import { getLagosHour } from '../utils/date';
import { searchFoods } from '../utils/search';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

function getDefaultMealByHour(): MealType {
  const hr = getLagosHour();
  if (hr < 11) return 'Breakfast';
  if (hr < 16) return 'Lunch';
  if (hr < 21) return 'Dinner';
  return 'Snacks';
}

// 4 iconic Nigerian dishes starting with 4 different letters (A, E, J, M)
const FEATURED_FOUR_IDS = ['akara', 'egusi-soup', 'jollof-rice', 'moi-moi'] as const;

const FOOD_IMAGE_MAP: Record<string, string> = {
  akara: '/src/assets/images/food_akara_1796661104903.jpg',
  'egusi-soup': '/src/assets/images/food_egusi_eba_1796661104730.jpg',
  eba: '/src/assets/images/food_egusi_eba_1796661104730.jpg',
  'jollof-rice': '/src/assets/images/food_jollof_rice_1796661105231.jpg',
  'moi-moi': '/src/assets/images/food_moi_moi_1796661105565.jpg',
};

function getCategoryVisual(category: FoodCategory): {
  bg: string;
  icon: React.FC<{ className?: string }>;
} {
  switch (category) {
    case 'Rice and grains':
      return { bg: 'bg-[#FEF3C7] text-[#92400E]', icon: Utensils };
    case 'Swallows':
      return { bg: 'bg-[#F5EFE2] text-[#5E5238]', icon: Cookie };
    case 'Soups and stews':
      return { bg: 'bg-[#E5F2EA] text-[#144D36]', icon: Soup };
    case 'Proteins':
      return { bg: 'bg-[#FDE8E8] text-[#9B1C1C]', icon: Drumstick };
    case 'Vegetables':
      return { bg: 'bg-[#DCFCE7] text-[#166534]', icon: Leaf };
    case 'Fruits':
      return { bg: 'bg-[#FEF9C3] text-[#854D0E]', icon: Apple };
    case 'Drinks':
      return { bg: 'bg-[#E0F2FE] text-[#075985]', icon: Coffee };
    case 'Dairy and alternatives':
      return { bg: 'bg-[#F3E8FF] text-[#6B21A8]', icon: Milk };
    default:
      return { bg: 'bg-[#E5F2EA] text-[#144D36]', icon: Utensils };
  }
}

const FoodThumbnail: React.FC<{ food: Food; size?: 'sm' | 'card' }> = ({ food, size = 'sm' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = FOOD_IMAGE_MAP[food.id];
  const { bg, icon: Icon } = getCategoryVisual(food.category);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={food.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={
          size === 'card'
            ? 'w-full h-36 object-cover'
            : 'w-11 h-11 rounded-xl object-cover shrink-0'
        }
      />
    );
  }

  return (
    <div
      className={
        size === 'card'
          ? `w-full h-36 flex flex-col items-center justify-center ${bg}`
          : `w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${bg}`
      }
    >
      <Icon className={size === 'card' ? 'w-8 h-8' : 'w-5 h-5'} />
    </div>
  );
};

export const FoodLogScreen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const paramMeal = searchParams.get('meal') as MealType | null;
  const paramCategory = searchParams.get('category') as FoodCategory | null;
  const paramSearch = searchParams.get('search') ?? '';

  const foods = useChopwellStore((s) => s.foods);
  const foodLogs = useChopwellStore((s) => s.foodLogs);
  const compositeMeals = useChopwellStore((s) => s.compositeMeals);
  const selectedDate = useChopwellStore((s) => s.selectedDate);
  const logFoodEntry = useChopwellStore((s) => s.logFoodEntry);
  const deleteFoodLogEntry = useChopwellStore((s) => s.deleteFoodLogEntry);
  const logCompositeMeal = useChopwellStore((s) => s.logCompositeMeal);
  const deleteCompositeMeal = useChopwellStore((s) => s.deleteCompositeMeal);
  const recordSearchEvent = useChopwellStore((s) => s.recordSearchEvent);

  const [activeTab, setActiveTab] = useState<'discover' | 'combos' | 'today'>('discover');
  const [query, setQuery] = useState(paramSearch);
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'All'>(
    paramCategory && FOOD_CATEGORIES.includes(paramCategory) ? paramCategory : 'All'
  );
  const [selectedMealType] = useState<MealType>(
    paramMeal && MEAL_TYPES.includes(paramMeal) ? paramMeal : getDefaultMealByHour()
  );

  const [detailFood, setDetailFood] = useState<Food | null>(null);
  const [editingEntry, setEditingEntry] = useState<FoodLogEntry | undefined>(undefined);
  const [showCustomModal, setShowCustomModal] = useState<{ open: boolean; mode: 'custom' | 'request' }>({
    open: false,
    mode: 'custom',
  });
  const [showComboModal, setShowComboModal] = useState(false);

  const featuredFour = useMemo(() => {
    const map = new Map(foods.map((f) => [f.id, f]));
    return FEATURED_FOUR_IDS.map((id) => map.get(id)).filter((x): x is Food => Boolean(x));
  }, [foods]);

  const isDefaultDiscoverView = query.trim() === '' && selectedCategory === 'All';

  const searchResults = useMemo(
    () => searchFoods(foods, query, selectedCategory),
    [foods, query, selectedCategory]
  );

  const todayLogs = useMemo(
    () => foodLogs.filter((f) => f.date === selectedDate),
    [foodLogs, selectedDate]
  );

  const handleSearchBlur = () => {
    if (query.trim().length >= 2) {
      recordSearchEvent(query, searchResults.length);
    }
  };

  const handleLogAgain = async (entry: FoodLogEntry) => {
    await logFoodEntry({
      date: selectedDate,
      mealType: selectedMealType,
      foodId: entry.foodId,
      foodName: entry.foodName,
      category: entry.category,
      preparation: entry.preparation,
      portionId: entry.portionId,
      portionLabel: entry.portionLabel,
      quantity: entry.quantity,
      grams: entry.grams,
      calories: entry.calories,
      protein: entry.protein,
      carbs: entry.carbs,
      fat: entry.fat,
      fibre: entry.fibre,
      confidence: entry.confidence,
    });
  };

  return (
    <div className="px-6 pt-6 pb-8 space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cw-ink)]">Log a meal</h1>
          <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">
            Search 55+ Nigerian dishes or tap a pick
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowComboModal(true)}
            className="min-h-[38px] px-3 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Combo</span>
          </button>
          <TopBarAvatar />
        </div>
      </header>

      {/* Clean 3-tab Segmented Control */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[var(--cw-surface-muted)]">
        {[
          { id: 'discover', label: 'Discover' },
          { id: 'combos', label: 'Combos' },
          { id: 'today', label: `Today (${todayLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`min-h-[38px] rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[var(--cw-surface)] text-[var(--cw-ink)] shadow-xs'
                : 'text-[var(--cw-ink-muted)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'discover' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--cw-ink-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={handleSearchBlur}
              placeholder="Search jollof, dodo, ofe onugbu, suya..."
              className="w-full min-h-[48px] pl-11 pr-4 rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] text-sm text-[var(--cw-ink)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#144D36] text-white'
                  : 'bg-[var(--cw-surface)] border border-[var(--cw-border)] text-[var(--cw-ink-muted)]'
              }`}
            >
              Featured
            </button>
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[34px] px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#144D36] text-white'
                    : 'bg-[var(--cw-surface)] border border-[var(--cw-border)] text-[var(--cw-ink-muted)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {isDefaultDiscoverView ? (
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-2 gap-3.5">
                {featuredFour.map((food) => {
                  const defaultPor = food.portions[0];
                  const estKcal = Math.round(
                    (food.nutrientsPer100g.calories * (defaultPor?.grams ?? 100)) / 100
                  );
                  return (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => {
                        setEditingEntry(undefined);
                        setDetailFood(food);
                      }}
                      className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] overflow-hidden text-left shadow-xs hover:shadow-md transition-all group"
                    >
                      <div className="relative overflow-hidden">
                        <FoodThumbnail food={food} size="card" />
                        <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FACC15] text-[#112A1F] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                          <Plus className="w-4 h-4" strokeWidth={2.5} />
                        </span>
                      </div>
                      <div className="p-3.5 space-y-0.5">
                        <p className="text-sm font-bold text-[var(--cw-ink)] truncate">
                          {food.name}
                        </p>
                        <p className="text-xs text-[var(--cw-ink-muted)] truncate tabular-nums">
                          {estKcal} kcal · {defaultPor?.unit}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-3 pt-1 text-xs text-[var(--cw-ink-muted)]">
                <button
                  type="button"
                  onClick={() => setShowCustomModal({ open: true, mode: 'custom' })}
                  className="font-semibold text-[#144D36] dark:text-[#4ADE80] hover:underline"
                >
                  + Add custom food
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setShowCustomModal({ open: true, mode: 'request' })}
                  className="font-semibold text-[var(--cw-ink-muted)] hover:underline"
                >
                  Request a dish
                </button>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-6 text-center space-y-3">
              <p className="text-sm font-bold text-[var(--cw-ink)]">No match for “{query}”</p>
              <p className="text-xs text-[var(--cw-ink-muted)]">
                Add it yourself or send us a missing food request.
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => setShowCustomModal({ open: true, mode: 'custom' })}
                  className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] text-[#112A1F] text-xs font-bold"
                >
                  Add Custom Food
                </button>
                <button
                  type="button"
                  onClick={() => setShowCustomModal({ open: true, mode: 'request' })}
                  className="min-h-[42px] px-4 rounded-xl bg-[#144D36] text-white text-xs font-semibold"
                >
                  Request Food
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {searchResults.map((food) => {
                const defaultPor = food.portions[0];
                const estKcal = Math.round(
                  (food.nutrientsPer100g.calories * (defaultPor?.grams ?? 100)) / 100
                );
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => {
                      setEditingEntry(undefined);
                      setDetailFood(food);
                    }}
                    className="w-full min-h-[64px] rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--cw-surface-muted)]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FoodThumbnail food={food} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--cw-ink)] truncate">
                          {food.name}
                        </p>
                        <p className="text-xs text-[var(--cw-ink-muted)] truncate mt-0.5 tabular-nums">
                          {defaultPor?.label} · {estKcal} kcal
                        </p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#FACC15] text-[#112A1F] flex items-center justify-center shrink-0">
                      <Plus className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'combos' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setShowComboModal(true)}
            className="w-full min-h-[48px] rounded-2xl bg-[#144D36] text-white text-sm font-bold flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Meal Combo</span>
          </button>

          {compositeMeals.length === 0 ? (
            <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-6 text-center space-y-2">
              <p className="text-sm font-bold text-[var(--cw-ink)]">No saved combos yet</p>
              <p className="text-xs text-[var(--cw-ink-muted)]">
                Save pairings like Jollof + Dodo + Chicken for one-tap logging.
              </p>
            </div>
          ) : (
            compositeMeals.map((meal) => (
              <div
                key={meal.id}
                className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--cw-ink)]">{meal.name}</p>
                    <p className="text-xs text-[var(--cw-ink-muted)] tabular-nums mt-0.5">
                      {meal.totalCalories} kcal · P {meal.totalProtein}g · C {meal.totalCarbs}g
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCompositeMeal(meal.id)}
                    aria-label={`Delete ${meal.name}`}
                    className="p-2 text-[var(--cw-ink-muted)] hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => logCompositeMeal(meal, selectedMealType)}
                  className="w-full min-h-[40px] rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold"
                >
                  Log to {selectedMealType}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'today' && (
        <div className="space-y-4">
          {todayLogs.length === 0 ? (
            <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-6 text-center space-y-3">
              <p className="text-sm font-bold text-[var(--cw-ink)]">Nothing logged today yet</p>
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="min-h-[42px] px-5 rounded-xl bg-[#FACC15] text-[#112A1F] text-xs font-bold"
              >
                Browse Foods
              </button>
            </div>
          ) : (
            MEAL_TYPES.map((mt) => {
              const items = todayLogs.filter((l) => l.mealType === mt);
              if (items.length === 0) return null;
              return (
                <div key={mt} className="space-y-2">
                  <h2 className="text-xs font-bold text-[var(--cw-ink-muted)] px-1">{mt}</h2>
                  {items.map((entry) => {
                    const matchedFood = foods.find((f) => f.id === entry.foodId);
                    return (
                      <div
                        key={entry.id}
                        className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-3 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {matchedFood && <FoodThumbnail food={matchedFood} size="sm" />}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--cw-ink)] truncate">
                              {entry.foodName}
                            </p>
                            <p className="text-xs text-[var(--cw-ink-muted)] tabular-nums truncate">
                              {entry.quantity}x {entry.portionLabel} · {entry.calories} kcal
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleLogAgain(entry)}
                            aria-label={`Log ${entry.foodName} again`}
                            className="w-9 h-9 rounded-xl bg-[var(--cw-bg)] flex items-center justify-center text-[#144D36] dark:text-[#4ADE80]"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                          {matchedFood && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingEntry(entry);
                                setDetailFood(matchedFood);
                              }}
                              aria-label={`Edit ${entry.foodName}`}
                              className="w-9 h-9 rounded-xl bg-[var(--cw-bg)] flex items-center justify-center text-[var(--cw-ink)]"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteFoodLogEntry(entry.id)}
                            aria-label={`Delete ${entry.foodName}`}
                            className="w-9 h-9 rounded-xl bg-[var(--cw-bg)] flex items-center justify-center text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      )}

      {detailFood && (
        <FoodDetailModal
          food={detailFood}
          initialMealType={selectedMealType}
          editingEntry={editingEntry}
          onClose={() => {
            setDetailFood(null);
            setEditingEntry(undefined);
          }}
        />
      )}

      {showCustomModal.open && (
        <CustomFoodModal
          initialMode={showCustomModal.mode}
          initialQuery={query}
          onCreatedFood={(food) => {
            setEditingEntry(undefined);
            setDetailFood(food);
          }}
          onClose={() => setShowCustomModal({ open: false, mode: 'custom' })}
        />
      )}

      {showComboModal && <CompositeMealModal onClose={() => setShowComboModal(false)} />}
    </div>
  );
};
