import { useCallback, useEffect, useState } from 'react';

interface FullscreenElementExt extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

interface DocumentFullscreenExt extends Document {
  webkitFullscreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
}

function getIsFullscreenNow(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as DocumentFullscreenExt;
  if (doc.fullscreenElement || doc.webkitFullscreenElement || doc.msFullscreenElement) {
    return true;
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    if (window.matchMedia('(display-mode: fullscreen)').matches) {
      return true;
    }
  }
  return false;
}

export function useFullscreen(autoEnter = true) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(getIsFullscreenNow);

  const enterFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (getIsFullscreenNow()) return;
    const el = document.documentElement as FullscreenElementExt;
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        await el.msRequestFullscreen();
      }
      setIsFullscreen(getIsFullscreenNow());
    } catch {
      // Ignore if browser disallows non-gesture fullscreen
    }
  }, []);

  useEffect(() => {
    const sync = () => setIsFullscreen(getIsFullscreenNow());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    window.addEventListener('resize', sync);

    if (autoEnter) {
      void enterFullscreen();
    }

    const onFirstGesture = () => {
      if (autoEnter && !getIsFullscreenNow()) {
        void enterFullscreen();
      }
    };
    document.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('click', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });

    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('pointerdown', onFirstGesture, { capture: true });
      document.removeEventListener('touchstart', onFirstGesture, { capture: true });
      document.removeEventListener('click', onFirstGesture, { capture: true });
      document.removeEventListener('keydown', onFirstGesture, { capture: true });
    };
  }, [autoEnter, enterFullscreen]);

  const exitFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    const doc = document as DocumentFullscreenExt;
    try {
      if (doc.fullscreenElement && doc.exitFullscreen) {
        await doc.exitFullscreen();
      } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      } else if (doc.msFullscreenElement && doc.msExitFullscreen) {
        await doc.msExitFullscreen();
      }
      setIsFullscreen(getIsFullscreenNow());
    } catch {
      // ignore
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (getIsFullscreenNow()) {
      await exitFullscreen();
    } else {
      await enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen]);

  return {
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}
