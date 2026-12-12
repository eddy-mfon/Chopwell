import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface OnboardingInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'number';
  placeholder?: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  autoFocus?: boolean;
}

export const OnboardingInput: React.FC<OnboardingInputProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  unit,
  min = 1,
  max = 300,
  step = 1,
  autoFocus = false,
}) => {
  if (type === 'number') {
    const num = Number(value) || min;
    const dec = () => onChange(String(Math.max(min, Number((num - step).toFixed(1)))));
    const inc = () => onChange(String(Math.min(max, Number((num + step).toFixed(1)))));

    const handleNumericChange = (raw: string) => {
      const cleaned = step < 1 ? raw.replace(/[^0-9.]/g, '') : raw.replace(/[^0-9]/g, '');
      onChange(cleaned);
    };

    const handleNumericBlur = () => {
      if (value.trim() === '') {
        onChange(String(min));
        return;
      }
      const parsed = Number(value);
      if (Number.isNaN(parsed)) {
        onChange(String(min));
        return;
      }
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(String(clamped));
    };

    return (
      <div className="rounded-2xl bg-[var(--cw-surface)] border-2 border-[var(--cw-border)] focus-within:border-[#144D36] p-3.5 transition-colors">
        <div className="flex items-center justify-center gap-1 mb-2">
          <span className="text-[11px] font-bold text-[var(--cw-ink-muted)]">{label}</span>
          {unit && (
            <span className="text-[11px] font-semibold text-[#144D36] dark:text-[#4ADE80]">
              ({unit})
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={dec}
            aria-label={`Decrease ${label}`}
            className="w-9 h-9 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] flex items-center justify-center shrink-0 hover:bg-[var(--cw-primary-soft)] active:scale-95 transition"
          >
            <Minus className="w-4 h-4" />
          </button>

          <input
            type="text"
            inputMode={step < 1 ? 'decimal' : 'numeric'}
            pattern={step < 1 ? '[0-9.]*' : '[0-9]*'}
            value={value}
            onChange={(e) => handleNumericChange(e.target.value)}
            onBlur={handleNumericBlur}
            aria-label={unit ? `${label} (${unit})` : label}
            className="w-full min-w-0 text-center text-2xl font-bold tabular-nums bg-transparent text-[var(--cw-ink)] focus:outline-none"
          />

          <button
            type="button"
            onClick={inc}
            aria-label={`Increase ${label}`}
            className="w-9 h-9 rounded-xl bg-[var(--cw-bg)] border border-[var(--cw-border)] flex items-center justify-center shrink-0 hover:bg-[var(--cw-primary-soft)] active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--cw-surface)] border-2 border-[var(--cw-border)] focus-within:border-[#144D36] px-4 py-3 transition-colors shadow-xs">
      <label className="block text-[11px] font-bold text-[var(--cw-ink-muted)] mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full text-lg font-bold text-[var(--cw-ink)] placeholder:text-[var(--cw-ink-muted)]/50 bg-transparent focus:outline-none"
      />
    </div>
  );
};
