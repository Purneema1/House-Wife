import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const noteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current) {
        window.clearTimeout(noteTimerRef.current);
      }
    };
  }, []);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Installed as App</span>
      </div>
    );
  }

  const handleDirectInstall = async () => {
    if (installing) return;
    if (noteTimerRef.current) {
      window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
    if (isInstallable) {
      setInstalling(true);
      setStatusNote(null);
      const accepted = await install();
      setInstalling(false);
      if (!accepted) {
        setStatusNote('Install dismissed — tap again anytime.');
      }
    } else if (isIOS) {
      setStatusNote('Safari ma Share icon tap garera "Add to Home Screen" chhannuhosh.');
      noteTimerRef.current = window.setTimeout(() => setStatusNote(null), 5000);
    } else {
      const inIframe = typeof window !== 'undefined' && window.self !== window.top;
      setStatusNote(
        inIframe
          ? 'Open directly in Chrome tab for 1-tap direct install.'
          : '1-tap install activates automatically once browser marks page ready.'
      );
      noteTimerRef.current = window.setTimeout(() => setStatusNote(null), 3500);
    }
  };

  return (
    <div className="w-full space-y-1.5">
      <button
        type="button"
        onClick={handleDirectInstall}
        disabled={installing}
        className={`flex items-center justify-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold shadow-sm active:scale-95 transition whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-3 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{installing ? 'Installing...' : 'Install App'}</span>
      </button>
      {statusNote && (
        <p className="text-[11px] font-medium text-slate-600 text-center leading-snug">
          {statusNote}
        </p>
      )}
    </div>
  );
};
