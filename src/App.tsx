/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MobileShell } from './components/MobileShell';
import { FoodLogScreen } from './screens/FoodLogScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LearnScreen } from './screens/LearnScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { useChopwellStore } from './store/useChopwellStore';

export default function App() {
  const isHydrated = useChopwellStore((s) => s.isHydrated);
  const consent = useChopwellStore((s) => s.consent);
  const profile = useChopwellStore((s) => s.profile);
  const hydrate = useChopwellStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      {!isHydrated ? (
        <MobileShell hideNav>
          <div className="min-h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#144D36] flex items-center justify-center shadow-md">
              <span className="text-2xl font-bold text-[#FACC15] font-display">C</span>
            </div>
            <p className="text-sm font-semibold text-[var(--cw-ink-muted)]">
              Loading your Chopwell kitchen...
            </p>
          </div>
        </MobileShell>
      ) : !consent?.acceptedPrivacyAndDisclaimer ? (
        <MobileShell hideNav>
          <WelcomeScreen />
        </MobileShell>
      ) : !profile?.onboardingCompleted ? (
        <MobileShell hideNav>
          <OnboardingScreen />
        </MobileShell>
      ) : (
        <MobileShell>
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/learn" element={<LearnScreen />} />
            <Route path="/log" element={<FoodLogScreen />} />
            <Route path="/progress" element={<ProgressScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MobileShell>
      )}
    </BrowserRouter>
  );
}
