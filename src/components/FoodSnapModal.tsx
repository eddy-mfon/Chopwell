/**
 * File: src/components/FoodSnapModal.tsx
 * Purpose: Modal UI for capturing/uploading up to 3 meal angles, running
 * Gemini nutrition analysis, optionally saving the result as a regular meal,
 * and logging entries directly to the selected day in Chopwell.
 */



import React, { useRef, useState } from 'react';
import { Camera, Loader2, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { analyzeFoodPhotos } from '../services/geminiFoodAnalyzer';
import { useChopwellExtensionsStore } from '../store/useChopwellExtensionsStore';
import { useChopwellStore } from '../store/useChopwellStore';
import {
  FoodAnalysisResult,
  SavedRegularMealItem,
} from '../types/chopwellExtensions';
import { MealType } from '../types/models';

interface FoodSnapModalProps {
  initialMealType?: MealType;
  onClose: () => void;
}

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const FoodSnapModal: React.FC<FoodSnapModalProps> = ({
  initialMealType = 'Lunch',
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { selectedDate, logFoodEntry, showToast } = useChopwellStore();
  const { saveRegularMeal } = useChopwellExtensionsStore();

  const [mealType, setMealType] = useState<MealType>(initialMealType);
  const [photos, setPhotos] = useState<{ file: File; previewUrl: string }[]>([]);
  const [note, setNote] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FoodAnalysisResult | null>(null);
  const [saveAsRegular, setSaveAsRegular] = useState(false);
  const [regularMealName, setRegularMealName] = useState('');
  const [isLogging, setIsLogging] = useState(false);

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList).slice(0, Math.max(0, 3 - photos.length));
    const mapped = incoming.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...mapped]);
    setError(null);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleAnalyze = async () => {
    if (photos.length === 0) {
      setError('Add at least 1 photo of your meal or food label.');
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeFoodPhotos(
        photos.map((p) => p.file),
        note
      );
      setResult(analysis);
      setRegularMealName(analysis.mealSummary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze photo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleConfirmLog = async () => {
    if (!result || result.items.length === 0) return;
    setIsLogging(true);
    try {
      const regularItems: SavedRegularMealItem[] = [];

      for (const item of result.items) {
        const foodId = `ai-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        await logFoodEntry({
          date: selectedDate,
          mealType,
          foodId,
          foodName: item.name,
          category: item.category,
          preparation: item.preparation,
          portionId: `ai-${item.portionUnit}`,
          portionLabel: item.portionLabel,
          quantity: 1,
          grams: Math.round(item.estimatedGrams),
          calories: Math.round(item.calories),
          protein: Math.round(item.protein * 10) / 10,
          carbs: Math.round(item.carbs * 10) / 10,
          fat: Math.round(item.fat * 10) / 10,
          fibre: item.fibre !== undefined ? Math.round(item.fibre * 10) / 10 : undefined,
          confidence: 'Estimated',
        });

        regularItems.push({
          foodId,
          foodName: item.name,
          category: item.category,
          preparation: item.preparation,
          portionId: `ai-${item.portionUnit}`,
          portionLabel: item.portionLabel,
          quantity: 1,
          grams: Math.round(item.estimatedGrams),
          calories: Math.round(item.calories),
          protein: Math.round(item.protein * 10) / 10,
          carbs: Math.round(item.carbs * 10) / 10,
          fat: Math.round(item.fat * 10) / 10,
          fibre: item.fibre,
        });
      }

      if (saveAsRegular) {
        saveRegularMeal(regularMealName || result.mealSummary, mealType, regularItems);
      }

      showToast({
        message: `Logged ${result.mealSummary}`,
        subtext: saveAsRegular ? 'Saved to your Regular Meals' : undefined,
        tone: 'success',
      });
      onClose();
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--cw-surface)] text-[var(--cw-ink)] border border-[var(--cw-border)] p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--cw-primary)]" />
            <h2 className="text-lg font-semibold">AI Meal Snap</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--cw-surface-muted)]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meal Type Selector */}
        <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
          {MEAL_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setMealType(type)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                mealType === type
                  ? 'bg-[var(--cw-primary)] text-white border-[var(--cw-primary)]'
                  : 'bg-[var(--cw-surface-muted)] text-[var(--cw-ink-muted)] border-transparent'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Multi-angle photo picker */}
        <div className="grid grid-cols-3 gap-2.5 mb-3">
          {photos.map((p, idx) => (
            <div
              key={p.previewUrl}
              className="relative aspect-square rounded-xl overflow-hidden border border-[var(--cw-border)]"
            >
              <img
                src={p.previewUrl}
                alt={`Angle ${idx + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemovePhoto(idx)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

          {photos.length < 3 && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-[var(--cw-border)] flex flex-col items-center justify-center gap-1 text-[var(--cw-ink-muted)] hover:bg-[var(--cw-surface-muted)]"
            >
              {photos.length === 0 ? (
                <Camera className="w-5 h-5" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              <span className="text-xs font-medium">
                {photos.length === 0 ? 'Add photo' : 'Add angle'}
              </span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="hidden"
          onChange={(e) => handleAddFiles(e.target.files)}
        />

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. 2 spoons of palm oil, half wrap eba)"
          className="w-full mb-3 px-3 py-2 rounded-xl bg-[var(--cw-surface-muted)] border border-[var(--cw-border)] text-sm outline-none"
        />

        {error && (
          <div className="mb-3 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {!result && (
          <button
            type="button"
            disabled={isAnalyzing || photos.length === 0}
            onClick={handleAnalyze}
            className="w-full py-2.5 rounded-xl bg-[var(--cw-primary)] hover:bg-[var(--cw-primary-dark)] disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing meal...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Analyze with Gemini ({photos.length}/3)
              </>
            )}
          </button>
        )}

        {result && (
          <div className="mt-4 space-y-3">
            <div className="p-3 rounded-xl bg-[var(--cw-primary-soft)] border border-[var(--cw-border)]">
              <p className="font-semibold text-sm">{result.mealSummary}</p>
              <div className="flex gap-4 mt-1.5 text-xs tabular-nums text-[var(--cw-ink-muted)]">
                <span className="font-semibold text-[var(--cw-ink)]">
                  {Math.round(result.totalCalories)} kcal
                </span>
                <span>P: {Math.round(result.totalProtein)}g</span>
                <span>C: {Math.round(result.totalCarbs)}g</span>
                <span>F: {Math.round(result.totalFat)}g</span>
              </div>
              {result.advice && (
                <p className="text-xs mt-1.5 text-[var(--cw-ink-muted)]">{result.advice}</p>
              )}
            </div>

            <div className="space-y-2">
              {result.items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="p-2.5 rounded-xl border border-[var(--cw-border)] bg-[var(--cw-surface)] flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-[var(--cw-ink-muted)]">
                      {item.portionLabel} ({Math.round(item.estimatedGrams)}g) · {item.preparation}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold">{Math.round(item.calories)} kcal</p>
                    <p className="text-[11px] text-[var(--cw-ink-muted)]">
                      P{Math.round(item.protein)} C{Math.round(item.carbs)} F{Math.round(item.fat)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={saveAsRegular}
                onChange={(e) => setSaveAsRegular(e.target.checked)}
                className="rounded"
              />
              <span>Save as a Regular Meal for 1-tap logging</span>
            </label>

            {saveAsRegular && (
              <input
                type="text"
                value={regularMealName}
                onChange={(e) => setRegularMealName(e.target.value)}
                placeholder="Name this regular meal"
                className="w-full px-3 py-2 rounded-xl bg-[var(--cw-surface-muted)] border border-[var(--cw-border)] text-sm outline-none"
              />
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResult(null)}
                className="flex-1 py-2.5 rounded-xl border border-[var(--cw-border)] text-sm font-medium"
              >
                Re-scan
              </button>
              <button
                type="button"
                disabled={isLogging}
                onClick={handleConfirmLog}
                className="flex-[2] py-2.5 rounded-xl bg-[var(--cw-primary)] hover:bg-[var(--cw-primary-dark)] text-white text-sm font-semibold"
              >
                {isLogging ? 'Logging...' : `Log to ${mealType}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};