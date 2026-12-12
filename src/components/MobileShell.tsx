import React, { useEffect, useRef } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Home,
  Plus,
  Sparkles,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useChopwellStore } from '../store/useChopwellStore';

interface MobileShellProps {
  children: React.ReactNode;
  hideNav?: boolean;
}

export const MobileShell: React.FC<MobileShellProps> = ({ children, hideNav = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);
  const isOnline = useOnlineStatus();
  const toast = useChopwellStore((s) => s.toast);
  const dismissToast = useChopwellStore((s) => s.dismissToast);
  const undoFoodLogs = useChopwellStore((s) => s.undoFoodLogs);

  const isHome = location.pathname === '/';
  const isLearn = location.pathname.startsWith('/learn');
  const isLog = location.pathname.startsWith('/log');
  const isProgress = location.pathname.startsWith('/progress');
  const isProfile = location.pathname.startsWith('/profile');

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, hideNav]);

  return (
    <div className="min-h-screen w-full bg-[#F2EFE8] dark:bg-[#06100B] flex justify-center md:py-6 md:px-4">
      <div className="relative w-full max-w-[430px] min-h-screen md:min-h-[840px] md:max-h-[920px] bg-[var(--cw-bg)] text-[var(--cw-ink)] md:rounded-[36px] md:shadow-2xl md:border md:border-[var(--cw-border)] flex flex-col overflow-hidden">
        {!isOnline && (
          <div className="bg-[#144D36] text-white px-4 py-1.5 text-xs font-medium flex items-center justify-center gap-2 shrink-0">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Offline mode — saved locally</span>
          </div>
        )}

        <main
          ref={mainRef}
          className={`flex-1 overflow-y-auto no-scrollbar ${hideNav ? 'pb-4' : 'pb-28'}`}
        >
          {children}
        </main>

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed md:absolute bottom-24 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[390px] bg-[#112A1F] text-white rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-3 border border-white/10"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.tone === 'celebration' ? (
                <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#4ADE80] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{toast.message}</p>
                {toast.subtext && (
                  <p className="text-xs text-[#FACC15] font-medium tabular-nums">{toast.subtext}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {toast.undoEntryIds && toast.undoEntryIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => undoFoodLogs(toast.undoEntryIds!)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FACC15] text-[#112A1F] text-xs font-bold whitespace-nowrap hover:bg-[#FDE047] transition-colors"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="p-1.5 text-white/70 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!hideNav && (
          <nav
            aria-label="Primary navigation"
            className="fixed md:absolute bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[356px]"
          >
            <div className="bg-[var(--cw-surface)]/95 backdrop-blur-md border border-[var(--cw-border)] rounded-full px-2 py-1.5 shadow-lg grid grid-cols-5 items-center gap-0.5">
              {/* 1. Home */}
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`min-h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 whitespace-nowrap ${
                  isHome
                    ? 'bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#FACC15] font-bold'
                    : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] font-medium'
                }`}
              >
                <Home className="w-[18px] h-[18px]" strokeWidth={isHome ? 2.4 : 1.9} />
                <span className="text-[10px] leading-none">Home</span>
              </button>

              {/* 2. Learn */}
              <button
                type="button"
                onClick={() => navigate('/learn')}
                className={`min-h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 whitespace-nowrap ${
                  isLearn
                    ? 'bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#FACC15] font-bold'
                    : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] font-medium'
                }`}
              >
                <BookOpen className="w-[18px] h-[18px]" strokeWidth={isLearn ? 2.4 : 1.9} />
                <span className="text-[10px] leading-none">Learn</span>
              </button>

              {/* 3. Center Primary Action '+' */}
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => navigate('/log')}
                  aria-label="Log meal"
                  className={`w-11 h-11 rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all shrink-0 ${
                    isLog
                      ? 'bg-[#EAB308] ring-4 ring-[#FACC15]/35 scale-105'
                      : 'bg-[#FACC15] hover:bg-[#EAB308]'
                  }`}
                >
                  <Plus className="w-5 h-5 text-[#112A1F]" strokeWidth={2.7} />
                </button>
              </div>

              {/* 4. Progress */}
              <button
                type="button"
                onClick={() => navigate('/progress')}
                className={`min-h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 whitespace-nowrap ${
                  isProgress
                    ? 'bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#FACC15] font-bold'
                    : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] font-medium'
                }`}
              >
                <BarChart3 className="w-[18px] h-[18px]" strokeWidth={isProgress ? 2.4 : 1.9} />
                <span className="text-[10px] leading-none">Progress</span>
              </button>

              {/* 5. Profile */}
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className={`min-h-[44px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95 whitespace-nowrap ${
                  isProfile
                    ? 'bg-[var(--cw-primary-soft)] text-[#144D36] dark:text-[#FACC15] font-bold'
                    : 'text-[var(--cw-ink-muted)] hover:text-[var(--cw-ink)] font-medium'
                }`}
              >
                <User className="w-[18px] h-[18px]" strokeWidth={isProfile ? 2.4 : 1.9} />
                <span className="text-[10px] leading-none">Profile</span>
              </button>
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
