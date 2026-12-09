import { useCallback, useEffect, useState } from 'react';

interface FullscreenElementExt extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

interface DocumentFullscreenExt extends Document {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozCancelFullScreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
}

let inFlightFullscreen = false;

function hasFullscreenElement(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as DocumentFullscreenExt;
  return Boolean(
    doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
  );
}

function getIsFullscreenNow(): boolean {
  if (hasFullscreenElement()) return true;
  if (typeof window !== 'undefined' && window.matchMedia) {
    if (window.matchMedia('(display-mode: fullscreen)').matches) {
      return true;
    }
  }
  return false;
}

async function tryRequestFullscreenOn(el: FullscreenElementExt): Promise<boolean> {
  if (el.requestFullscreen) {
    try {
      await el.requestFullscreen({ navigationUI: 'hide' });
      return true;
    } catch {
      try {
        await el.requestFullscreen();
        return true;
      } catch {
        // Fallback below
      }
    }
  }
  if (el.webkitRequestFullscreen) {
    try {
      await el.webkitRequestFullscreen();
      return true;
    } catch {
      // Fallback below
    }
  }
  if (el.mozRequestFullScreen) {
    try {
      await el.mozRequestFullScreen();
      return true;
    } catch {
      // Fallback below
    }
  }
  if (el.msRequestFullscreen) {
    try {
      await el.msRequestFullscreen();
      return true;
    } catch {
      // Fallback below
    }
  }
  return false;
}

export function useFullscreen(autoEnter = true) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(getIsFullscreenNow);

  const enterFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (hasFullscreenElement() || inFlightFullscreen) return;

    inFlightFullscreen = true;
    try {
      const rootEl = document.documentElement as FullscreenElementExt;
      const bodyEl = document.body as FullscreenElementExt | null;
      const entered = await tryRequestFullscreenOn(rootEl);
      if (!entered && bodyEl) {
        await tryRequestFullscreenOn(bodyEl);
      }
      if (typeof window !== 'undefined' && window.scrollY > 0) {
        window.scrollTo(0, 1);
      }
      setIsFullscreen(getIsFullscreenNow());
    } finally {
      inFlightFullscreen = false;
    }
  }, []);

  useEffect(() => {
    const sync = () => setIsFullscreen(getIsFullscreenNow());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    window.addEventListener('resize', sync);

    let attemptedFirstGesture = false;
    if (autoEnter) {
      void enterFullscreen();
    }

    const onFirstGesture = () => {
      if (attemptedFirstGesture) return;
      attemptedFirstGesture = true;
      if (autoEnter && !hasFullscreenElement()) {
        void enterFullscreen();
      }
      document.removeEventListener('touchend', onFirstGesture, { capture: true });
      document.removeEventListener('pointerup', onFirstGesture, { capture: true });
      document.removeEventListener('click', onFirstGesture, { capture: true });
      document.removeEventListener('keydown', onFirstGesture, { capture: true });
    };
    document.addEventListener('touchend', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('pointerup', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('click', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });

    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      document.removeEventListener('mozfullscreenchange', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('touchend', onFirstGesture, { capture: true });
      document.removeEventListener('pointerup', onFirstGesture, { capture: true });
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
      } else if (doc.mozFullScreenElement && doc.mozCancelFullScreen) {
        await doc.mozCancelFullScreen();
      } else if (doc.msFullscreenElement && doc.msExitFullscreen) {
        await doc.msExitFullscreen();
      }
      setIsFullscreen(getIsFullscreenNow());
    } catch {
      // ignore
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (hasFullscreenElement()) {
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
