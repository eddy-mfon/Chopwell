import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface OnboardingQuestionProps {
  headline: string;
  subtitle?: string;
  infoText?: string;
  align?: 'center' | 'left';
}

export const OnboardingQuestion: React.FC<OnboardingQuestionProps> = ({
  headline,
  subtitle,
  infoText,
  align = 'center',
}) => {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className={`space-y-2 mb-5 ${align === 'center' ? 'text-center' : 'text-left'}`}>
      <div
        className={`flex items-center gap-2 ${
          align === 'center' ? 'justify-center' : 'justify-start'
        }`}
      >
        <h1 className="text-2xl font-bold text-[var(--cw-ink)] leading-tight">{headline}</h1>
        {infoText && (
          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-label="Why we ask this"
            aria-expanded={showInfo}
            className="w-7 h-7 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center text-[#144D36] dark:text-[#4ADE80] shrink-0 hover:bg-[var(--cw-primary-soft)]"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {subtitle && (
        <p className="text-sm text-[var(--cw-ink-muted)] leading-snug max-w-[320px] mx-auto">
          {subtitle}
        </p>
      )}

      {infoText && showInfo && (
        <div className="rounded-2xl bg-[var(--cw-primary-soft)] px-3.5 py-2.5 text-xs text-[var(--cw-ink)] text-left leading-relaxed mt-2">
          {infoText}
        </div>
      )}
    </div>
  );
};
