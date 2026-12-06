import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Installed as App</span>
      </div>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`flex items-center justify-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-sm active:scale-95 transition whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-3 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isInstallable ? 'Install Android App' : 'Install as PWA'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Install Dream Life Simulator
                </h3>
                <p className="text-xs text-slate-500">Play offline fullscreen on your phone</p>
              </div>
            </div>

            {isIOS ? (
              <ol className="text-sm text-slate-700 space-y-2 list-decimal pl-5">
                <li>Tap the <strong>Share</strong> icon in Safari’s bottom toolbar.</li>
                <li>Scroll down and choose <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch fullscreen anytime!</li>
              </ol>
            ) : (
              <ol className="text-sm text-slate-700 space-y-2 list-decimal pl-5">
                <li>Open the browser menu (three dots) in Chrome on Android.</li>
                <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Confirm installation to launch like a native Android game.</li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm active:scale-95 transition"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </>
  );
};
