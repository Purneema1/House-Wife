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
let lastAttemptAt = 0;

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

function isDisplayModeFullscreen(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(display-mode: fullscreen)').matches;
}

function getIsFullscreenNow(): boolean {
  if (hasFullscreenElement()) return true;
  if (isDisplayModeFullscreen()) return true;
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
    if (document.visibilityState === 'hidden') return;
    if (hasFullscreenElement() || isDisplayModeFullscreen() || inFlightFullscreen) return;

    const now = Date.now();
    if (now - lastAttemptAt < 120) return;
    lastAttemptAt = now;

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
    const sync = () => {
      const fs = getIsFullscreenNow();
      setIsFullscreen(fs);
      if (autoEnter && !fs && document.visibilityState === 'visible') {
        void enterFullscreen();
      }
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        sync();
      }
    };

    const onPopStateReenter = () => {
      if (autoEnter && !getIsFullscreenNow()) {
        void enterFullscreen();
        window.setTimeout(() => {
          if (autoEnter && !getIsFullscreenNow()) {
            void enterFullscreen();
          }
        }, 60);
      }
    };

    // Persistent capture-phase listener so if Back/Esc ever exits fullscreen,
    // the very next touch, click, or keypress silently restores fullscreen immediately.
    const onUserGesture = () => {
      if (autoEnter && !getIsFullscreenNow()) {
        void enterFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);
    window.addEventListener('pageshow', onVisibilityOrFocus);
    window.addEventListener('resize', sync);
    window.addEventListener('popstate', onPopStateReenter);

    document.addEventListener('touchend', onUserGesture, { capture: true, passive: true });
    document.addEventListener('pointerup', onUserGesture, { capture: true, passive: true });
    document.addEventListener('click', onUserGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onUserGesture, { capture: true, passive: true });

    if (autoEnter) {
      void enterFullscreen();
    }

    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      document.removeEventListener('mozfullscreenchange', sync);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
      window.removeEventListener('pageshow', onVisibilityOrFocus);
      window.removeEventListener('resize', sync);
      window.removeEventListener('popstate', onPopStateReenter);
      document.removeEventListener('touchend', onUserGesture, { capture: true });
      document.removeEventListener('pointerup', onUserGesture, { capture: true });
      document.removeEventListener('click', onUserGesture, { capture: true });
      document.removeEventListener('keydown', onUserGesture, { capture: true });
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
