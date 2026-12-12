import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#112A1F] px-4 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Install Chopwell App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-2xl border border-[var(--cw-border)] bg-[var(--cw-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--cw-ink)] hover:bg-[var(--cw-surface-muted)] transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Install on iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl bg-[var(--cw-surface)] p-6 shadow-xl border border-[var(--cw-border)]">
              <h3 className="text-lg font-bold text-[var(--cw-ink)]">Install on iOS Safari</h3>
              <ol className="mt-3 space-y-2 text-sm text-[var(--cw-ink-muted)] list-decimal pl-4">
                <li>Tap the Share icon at the bottom of your Safari toolbar.</li>
                <li>Scroll down and tap Add to Home Screen.</li>
                <li>Tap Add to use Chopwell offline like a native app.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-2xl bg-[#144D36] text-white text-sm font-semibold hover:bg-[#0D3827] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
