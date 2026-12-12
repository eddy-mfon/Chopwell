import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { TopBarAvatar } from '../components/TopBarAvatar';
import { NUTRITION_LESSONS } from '../data/lessons';
import { useChopwellStore } from '../store/useChopwellStore';
import { Lesson } from '../types/models';

export const LearnScreen: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const lessonProgress = useChopwellStore((s) => s.lessonProgress);
  const userStreak = useChopwellStore((s) => s.userStreak);
  const completeLesson = useChopwellStore((s) => s.completeLesson);

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [phase, setPhase] = useState<'slides' | 'quiz' | 'complete'>('slides');
  const [slideIndex, setSlideIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    const paramId = searchParams.get('lesson');
    if (paramId) {
      const found = NUTRITION_LESSONS.find((l) => l.id === paramId);
      if (found) {
        openLesson(found);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeLesson?.id, phase, slideIndex, quizIndex]);

  const completedMap = new Map(lessonProgress.map((p) => [p.lessonId, p]));
  const completedTotal = lessonProgress.filter((p) => p.completed).length;

  const openLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setPhase('slides');
    setSlideIndex(0);
    setQuizIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
  };

  if (activeLesson) {
    const alreadyDone = completedMap.get(activeLesson.id)?.completed ?? false;

    if (phase === 'complete') {
      return (
        <div className="px-5 pt-8 pb-6 flex flex-col justify-between min-h-full space-y-6">
          <div className="rounded-3xl bg-[#144D36] text-white p-6 text-center space-y-4 shadow-lg">
            <div className="w-16 h-16 rounded-full bg-[#FACC15] text-[#112A1F] flex items-center justify-center mx-auto">
              <Award className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">Lesson Complete!</h1>
            <p className="text-sm text-white/85">{activeLesson.title}</p>
            <div className="rounded-2xl bg-white/10 p-4 flex items-center justify-around tabular-nums">
              <div>
                <p className="text-xs text-white/75">Quiz Score</p>
                <p className="text-xl font-bold">
                  {correctCount} / {activeLesson.quiz.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-white/75">XP Earned</p>
                <p className="text-xl font-bold text-[#FACC15]">
                  {alreadyDone ? 'Reviewed' : `+${activeLesson.xpReward} XP`}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="w-full min-h-[50px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm"
          >
            Back to All Lessons
          </button>
        </div>
      );
    }

    if (phase === 'quiz') {
      const q = activeLesson.quiz[quizIndex];
      const isAnswered = selectedOption !== null;
      const isCorrect = selectedOption === q.correctIndex;

      const handleNextQuiz = async () => {
        const nextCorrect = correctCount + (isCorrect ? 1 : 0);
        if (quizIndex + 1 < activeLesson.quiz.length) {
          setCorrectCount(nextCorrect);
          setQuizIndex((i) => i + 1);
          setSelectedOption(null);
        } else {
          setCorrectCount(nextCorrect);
          await completeLesson(
            activeLesson.id,
            nextCorrect,
            activeLesson.quiz.length,
            activeLesson.xpReward
          );
          setPhase('complete');
        }
      };

      return (
        <div className="px-5 pt-5 pb-6 space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveLesson(null)}
              aria-label="Exit lesson"
              className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-bold text-[var(--cw-ink-muted)] tabular-nums">
              Quick Check · {quizIndex + 1} of {activeLesson.quiz.length}
            </span>
          </div>

          <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
            <h1 className="text-lg font-bold text-[var(--cw-ink)] leading-snug">{q.question}</h1>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                let style =
                  'bg-[var(--cw-bg)] border-[var(--cw-border)] text-[var(--cw-ink)] hover:bg-[var(--cw-surface-muted)]';
                if (isAnswered) {
                  if (idx === q.correctIndex) {
                    style = 'bg-[#E5F2EA] border-[#144D36] text-[#112A1F] font-semibold';
                  } else if (idx === selectedOption) {
                    style = 'bg-red-50 border-red-400 text-red-900';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full min-h-[48px] p-3.5 rounded-2xl border text-left text-sm flex items-center justify-between gap-2 transition-colors ${style}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && idx === q.correctIndex && (
                      <CheckCircle2 className="w-5 h-5 text-[#144D36] shrink-0" />
                    )}
                    {isAnswered && idx === selectedOption && idx !== q.correctIndex && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="rounded-2xl bg-[var(--cw-primary-soft)] p-3.5 text-xs text-[var(--cw-ink)] leading-relaxed">
                <strong>{isCorrect ? 'Spot on!' : 'Good try:'}</strong> {q.explanation}
              </div>
            )}
          </div>

          {isAnswered && (
            <button
              type="button"
              onClick={handleNextQuiz}
              className="w-full min-h-[50px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm"
            >
              {quizIndex + 1 < activeLesson.quiz.length ? 'Next Question' : 'Finish Lesson'}
            </button>
          )}
        </div>
      );
    }

    // Slide reader
    const slide = activeLesson.slides[slideIndex];
    return (
      <div className="px-5 pt-5 pb-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            aria-label="Back to lessons"
            className="w-10 h-10 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 h-2 rounded-full bg-[var(--cw-surface-muted)] overflow-hidden">
            <div
              className="h-full bg-[#144D36] rounded-full transition-all"
              style={{
                width: `${((slideIndex + 1) / (activeLesson.slides.length + 1)) * 100}%`,
              }}
            />
          </div>
          <span className="text-xs font-semibold text-[var(--cw-ink-muted)] tabular-nums shrink-0">
            {slideIndex + 1}/{activeLesson.slides.length}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#144D36] dark:text-[#4ADE80]">
              {activeLesson.category} · {activeLesson.durationMinutes} min
            </p>
            <h1 className="text-2xl font-bold text-[var(--cw-ink)] mt-1">{activeLesson.title}</h1>
            {slideIndex === 0 && (
              <p className="text-sm text-[var(--cw-ink-muted)] mt-2 leading-relaxed">
                {activeLesson.intro}
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-5 space-y-4">
            <h2 className="text-lg font-bold text-[var(--cw-ink)]">{slide.heading}</h2>
            <p className="text-sm text-[var(--cw-ink-muted)] leading-relaxed">{slide.body}</p>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold text-[var(--cw-ink)]">Nigerian Food Examples</p>
              {slide.nigerianExamples.map((ex) => (
                <div
                  key={ex.food}
                  className="rounded-2xl bg-[var(--cw-bg)] border border-[var(--cw-border)] p-3"
                >
                  <p className="text-xs font-bold text-[#144D36] dark:text-[#4ADE80]">{ex.food}</p>
                  <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">{ex.note}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#FEF3C7] text-[#78350F] p-3.5 text-xs font-medium leading-relaxed">
              <strong>Key takeaway:</strong> {slide.takeaway}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {slideIndex > 0 && (
            <button
              type="button"
              onClick={() => setSlideIndex((i) => i - 1)}
              className="min-h-[48px] px-5 rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] text-sm font-semibold"
            >
              Previous
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (slideIndex + 1 < activeLesson.slides.length) {
                setSlideIndex((i) => i + 1);
              } else {
                setPhase('quiz');
              }
            }}
            className="flex-1 min-h-[48px] rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] font-bold text-sm"
          >
            {slideIndex + 1 < activeLesson.slides.length ? 'Next Card' : 'Start Quick Quiz'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-6 pb-8 space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--cw-ink)]">Learn</h1>
          <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5">
            {userStreak.learningStreak}d streak · Practical Nigerian food lessons
          </p>
        </div>
        <TopBarAvatar />
      </header>

      {/* Progress Summary Card */}
      <section className="rounded-3xl bg-[#144D36] text-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#FACC15] font-semibold">Learning Journey</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">
              {completedTotal} of {NUTRITION_LESSONS.length} lessons
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-[#FACC15]" />
          </div>
        </div>
        <div className="h-2 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-[#FACC15] rounded-full transition-all"
            style={{ width: `${Math.round((completedTotal / NUTRITION_LESSONS.length) * 100)}%` }}
          />
        </div>
      </section>

      {/* Lesson List */}
      <section className="space-y-2.5">
        {NUTRITION_LESSONS.map((lesson) => {
          const prog = completedMap.get(lesson.id);
          const done = prog?.completed ?? false;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => openLesson(lesson)}
              className="w-full min-h-[72px] rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--cw-surface-muted)]/50 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold tabular-nums shrink-0 ${
                    done
                      ? 'bg-[#144D36] text-white'
                      : 'bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  {done ? <CheckCircle2 className="w-5 h-5" /> : lesson.order}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--cw-ink)] leading-snug">
                    {lesson.title}
                  </p>
                  <p className="text-xs text-[var(--cw-ink-muted)] mt-0.5 tabular-nums">
                    {lesson.category} · {lesson.durationMinutes} min ·{' '}
                    <span className="text-[#144D36] dark:text-[#4ADE80] font-semibold">
                      {done ? 'Completed' : `+${lesson.xpReward} XP`}
                    </span>
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--cw-ink-muted)] shrink-0" />
            </button>
          );
        })}
      </section>

      <div className="rounded-2xl bg-[var(--cw-surface)] border border-[var(--cw-border)] p-4 flex items-center gap-3">
        <Sparkles className="w-5 h-5 text-[#EAB308] shrink-0" />
        <p className="text-xs text-[var(--cw-ink-muted)] leading-relaxed">
          All lessons are self-contained and offline-ready so you can learn on campus, in traffic, or anywhere.
        </p>
      </div>
    </div>
  );
};
