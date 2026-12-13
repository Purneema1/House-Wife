import { useCallback, useEffect, useRef, useState } from 'react';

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

function invokeFullscreenSync(el: FullscreenElementExt): void {
  if (el.requestFullscreen) {
    try {
      const p = el.requestFullscreen({ navigationUI: 'hide' });
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          try {
            const p2 = el.requestFullscreen?.();
            if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
          } catch {
            // ignore
          }
        });
      }
      return;
    } catch {
      try {
        const p2 = el.requestFullscreen();
        if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
        return;
      } catch {
        // Fallback below
      }
    }
  }
  if (el.webkitRequestFullscreen) {
    try {
      const p = el.webkitRequestFullscreen();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    } catch {
      // Fallback below
    }
  }
  if (el.mozRequestFullScreen) {
    try {
      const p = el.mozRequestFullScreen();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    } catch {
      // Fallback below
    }
  }
  if (el.msRequestFullscreen) {
    try {
      const p = el.msRequestFullscreen();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // ignore
    }
  }
}

export function useFullscreen(autoEnter = false) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(getIsFullscreenNow);

  const autoEnterRef = useRef<boolean>(autoEnter);
  autoEnterRef.current = autoEnter;
  const reenterTimerRef = useRef<number>(0);
  const lastAttemptRef = useRef<number>(0);

  const enterFullscreen = useCallback((force = false) => {
    if (typeof document === 'undefined') return;
    if (!force && document.visibilityState === 'hidden') return;
    if (hasFullscreenElement() || isDisplayModeFullscreen()) {
      setIsFullscreen(true);
      return;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - lastAttemptRef.current < 180) {
      return;
    }
    lastAttemptRef.current = now;

    const rootEl = document.documentElement as FullscreenElementExt;
    invokeFullscreenSync(rootEl);

    if (typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo(0, 1);
    }
    setIsFullscreen(getIsFullscreenNow());
  }, []);

  useEffect(() => {
    let disposed = false;

    const clearReenterTimers = () => {
      if (reenterTimerRef.current) {
        window.clearTimeout(reenterTimerRef.current);
        reenterTimerRef.current = 0;
      }
    };

    const sync = () => {
      const nowFull = getIsFullscreenNow();
      setIsFullscreen(nowFull);
      if (autoEnterRef.current && !nowFull && !disposed && document.visibilityState === 'visible') {
        enterFullscreen();
        clearReenterTimers();
        reenterTimerRef.current = window.setTimeout(() => {
          if (
            !disposed &&
            autoEnterRef.current &&
            !getIsFullscreenNow() &&
            document.visibilityState === 'visible'
          ) {
            enterFullscreen();
          }
        }, 120);
      }
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const nowFull = getIsFullscreenNow();
        setIsFullscreen(nowFull);
        if (autoEnterRef.current && !nowFull) {
          enterFullscreen();
        }
      }
    };

    const ensureFullOnGesture = () => {
      if (autoEnterRef.current && !getIsFullscreenNow() && document.visibilityState === 'visible') {
        enterFullscreen();
      }
    };

    const onPopState = () => {
      sync();
    };

    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);
    window.addEventListener('pageshow', onVisibilityOrFocus);
    window.addEventListener('resize', sync);
    window.visualViewport?.addEventListener('resize', sync);
    window.addEventListener('popstate', onPopState);

    // Re-enter immediately on the very first touch/press anywhere after notification drawer closes
    document.addEventListener('touchstart', ensureFullOnGesture, { capture: true, passive: true });
    document.addEventListener('pointerdown', ensureFullOnGesture, { capture: true, passive: true });
    document.addEventListener('touchend', ensureFullOnGesture, { capture: true, passive: true });
    document.addEventListener('pointerup', ensureFullOnGesture, { capture: true, passive: true });
    document.addEventListener('click', ensureFullOnGesture, { capture: true, passive: true });
    document.addEventListener('keydown', ensureFullOnGesture, { capture: true, passive: true });

    if (autoEnter) {
      enterFullscreen();
    }

    return () => {
      disposed = true;
      clearReenterTimers();
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      document.removeEventListener('mozfullscreenchange', sync);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
      window.removeEventListener('pageshow', onVisibilityOrFocus);
      window.removeEventListener('resize', sync);
      window.visualViewport?.removeEventListener('resize', sync);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('touchstart', ensureFullOnGesture, { capture: true });
      document.removeEventListener('pointerdown', ensureFullOnGesture, { capture: true });
      document.removeEventListener('touchend', ensureFullOnGesture, { capture: true });
      document.removeEventListener('pointerup', ensureFullOnGesture, { capture: true });
      document.removeEventListener('click', ensureFullOnGesture, { capture: true });
      document.removeEventListener('keydown', ensureFullOnGesture, { capture: true });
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
      enterFullscreen(true);
    }
  }, [enterFullscreen, exitFullscreen]);

  return {
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}
