import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { DailyMission } from '../../types/models';

interface DailyMissionCardProps {
  missions: DailyMission[];
  onQuickWater: () => void;
}

const MissionArt: React.FC<{ type: DailyMission['type']; completed: boolean }> = ({
  type,
  completed,
}) => {
  if (completed) {
    return (
      <motion.div
        initial={{ scale: 0.7, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
        className="relative w-11 h-11 rounded-2xl bg-[#FACC15] text-[#112A1F] flex items-center justify-center shrink-0 shadow-xs"
      >
        <Check className="w-5 h-5" strokeWidth={3} />
      </motion.div>
    );
  }

  switch (type) {
    case 'log_breakfast':
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] dark:bg-[#312812] text-[#B45309] dark:text-[#FACC15] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <path d="M5 15H23C23 19.4 19.4 23 15 23H13C8.6 23 5 19.4 5 15Z" fill="currentColor" opacity="0.25" stroke="currentColor" strokeWidth="1.8" />
            <path d="M9 11C9 9.5 11.2 8 14 8C16.8 8 19 9.5 19 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M14 4V6M7.5 6.5L8.8 7.8M20.5 6.5L19.2 7.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'track_water':
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] dark:bg-[#132C3A] text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <path
              d="M14 5C14 5 7.5 12.2 7.5 16.8C7.5 20.4 10.4 23.3 14 23.3C17.6 23.3 20.5 20.4 20.5 16.8C20.5 12.2 14 5 14 5Z"
              fill="currentColor"
              opacity="0.22"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M11.5 17.5C11.8 19 12.8 20 14.2 20.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'log_fruit':
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] dark:bg-[#143322] text-[#144D36] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" aria-hidden="true">
            <circle cx="14" cy="16" r="7" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.8" />
            <path d="M14 9C14 6.8 16.2 5 18.8 5C18.8 7.5 16.8 9 14 9Z" fill="currentColor" />
            <path d="M14 9V6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'complete_lesson':
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#E5F2EA] dark:bg-[#1B3B2B] text-[#144D36] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
      );
    default:
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#E5F2EA] dark:bg-[#1B3B2B] text-[#144D36] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
      );
  }
};

export const DailyMissionCard: React.FC<DailyMissionCardProps> = ({ missions, onQuickWater }) => {
  const navigate = useNavigate();

  const orderedMissions = useMemo(() => {
    return [...missions].sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [missions]);

  const [index, setIndex] = useState(0);
  if (orderedMissions.length === 0) return null;

  const safeIndex = index % orderedMissions.length;
  const mission = orderedMissions[safeIndex];
  const pct = Math.min(100, Math.round((mission.currentCount / Math.max(1, mission.targetCount)) * 100));

  const handleAction = () => {
    if (mission.type === 'log_breakfast') {
      navigate('/log?meal=Breakfast');
    } else if (mission.type === 'track_water') {
      onQuickWater();
    } else if (mission.type === 'log_fruit') {
      navigate('/log?category=Fruits');
    } else if (mission.type === 'complete_lesson') {
      navigate('/learn');
    } else if (mission.type === 'discover_food') {
      navigate('/log');
    } else {
      navigate('/progress');
    }
  };

  const getActionLabel = () => {
    if (mission.type === 'track_water') return '+Cup';
    if (mission.type === 'log_fruit') return 'Pick fruit';
    if (mission.type === 'complete_lesson') return 'Learn';
    return 'Log';
  };

  return (
    <section aria-label="Daily mission" className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-[var(--cw-ink)]">Today’s mission</h2>
        {orderedMissions.length > 1 && (
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--cw-ink-muted)] tabular-nums">
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + orderedMissions.length) % orderedMissions.length)
              }
              aria-label="Previous mission"
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[var(--cw-surface)] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>
              {safeIndex + 1}/{orderedMissions.length}
            </span>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % orderedMissions.length)}
              aria-label="Next mission"
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[var(--cw-surface)] transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${mission.id}-${mission.completed ? 'done' : 'active'}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`rounded-[24px] border p-4 transition-colors ${
            mission.completed
              ? 'bg-[#E5F2EA] dark:bg-[#173526] border-[#144D36]/25'
              : 'bg-[var(--cw-surface)] border-[var(--cw-border)] shadow-xs'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <MissionArt type={mission.type} completed={mission.completed} />

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[var(--cw-ink)] truncate">{mission.title}</p>
                <span className="text-[11px] font-bold tabular-nums text-[#144D36] dark:text-[#FACC15] shrink-0">
                  +{mission.xpReward} XP
                </span>
              </div>

              <p className="text-xs text-[var(--cw-ink-muted)] leading-snug line-clamp-2">
                {mission.completed
                  ? 'Mission complete — nice momentum today!'
                  : mission.description}
              </p>

              <div className="flex items-center gap-2 pt-0.5">
                <div className="flex-1 h-1.5 rounded-full bg-[var(--cw-surface-muted)] dark:bg-white/10 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${
                      mission.completed
                        ? 'bg-[#144D36] dark:bg-[#4ADE80]'
                        : 'bg-[#FACC15]'
                    }`}
                    initial={false}
                    animate={{ width: `${Math.max(mission.currentCount > 0 ? 12 : 0, pct)}%` }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-[var(--cw-ink-muted)] shrink-0">
                  {mission.currentCount}/{mission.targetCount}
                </span>
              </div>
            </div>

            {!mission.completed ? (
              <button
                type="button"
                onClick={handleAction}
                className="min-h-[40px] px-3.5 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] text-xs font-bold flex items-center gap-1 shrink-0 active:scale-95 transition-all whitespace-nowrap shadow-xs"
              >
                {mission.type === 'track_water' ? (
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                ) : null}
                <span>{getActionLabel()}</span>
                {mission.type !== 'track_water' ? (
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
                ) : null}
              </button>
            ) : (
              orderedMissions.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIndex((i) => (i + 1) % orderedMissions.length)}
                  className="min-h-[36px] px-3 rounded-full bg-[var(--cw-surface)] border border-[var(--cw-border)] text-[var(--cw-ink)] text-xs font-semibold shrink-0 active:scale-95 transition-all whitespace-nowrap"
                >
                  Next
                </button>
              )
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
};
