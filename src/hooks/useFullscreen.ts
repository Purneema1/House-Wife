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

export function useFullscreen(autoEnter = true) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(getIsFullscreenNow);

  const enterFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    if (document.visibilityState === 'hidden') return;
    if (hasFullscreenElement() || isDisplayModeFullscreen()) return;

    const rootEl = document.documentElement as FullscreenElementExt;
    invokeFullscreenSync(rootEl);

    if (typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo(0, 1);
    }
    setIsFullscreen(getIsFullscreenNow());
  }, []);

  useEffect(() => {
    const sync = () => {
      setIsFullscreen(getIsFullscreenNow());
    };

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        sync();
        if (autoEnter && !getIsFullscreenNow()) {
          enterFullscreen();
        }
      }
    };

    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    // Trigger synchronously inside click (guaranteed trusted gesture across Chrome/Android/WebView).
    // Never let touchend/pointerup race ahead and lock out click!
    const onClickCapture = () => {
      if (autoEnter && !getIsFullscreenNow()) {
        enterFullscreen();
      }
    };

    // Only use pointerup when the interaction was a drag/canvas/joystick gesture where click won't fire.
    const onPointerUpCapture = (e: PointerEvent) => {
      if (!autoEnter || getIsFullscreenNow()) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      const targetEl = e.target as HTMLElement | null;
      const isCanvasOrTouchZone = Boolean(
        targetEl?.tagName === 'CANVAS' || targetEl?.closest('.touch-none')
      );
      if (moved > 10 || isCanvasOrTouchZone) {
        enterFullscreen();
      }
    };

    const onKeyDownCapture = () => {
      if (autoEnter && !getIsFullscreenNow()) {
        enterFullscreen();
      }
    };

    const onPopState = () => {
      sync();
      if (autoEnter && !getIsFullscreenNow()) {
        enterFullscreen();
      }
    };

    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);
    window.addEventListener('pageshow', onVisibilityOrFocus);
    window.addEventListener('resize', sync);
    window.addEventListener('popstate', onPopState);

    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    document.addEventListener('pointerup', onPointerUpCapture, { capture: true, passive: true });
    document.addEventListener('click', onClickCapture, { capture: true, passive: true });
    document.addEventListener('keydown', onKeyDownCapture, { capture: true, passive: true });

    if (autoEnter) {
      enterFullscreen();
    }

    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      document.removeEventListener('mozfullscreenchange', sync);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
      window.removeEventListener('pageshow', onVisibilityOrFocus);
      window.removeEventListener('resize', sync);
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      document.removeEventListener('pointerup', onPointerUpCapture, { capture: true });
      document.removeEventListener('click', onClickCapture, { capture: true });
      document.removeEventListener('keydown', onKeyDownCapture, { capture: true });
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
      enterFullscreen();
    }
  }, [enterFullscreen, exitFullscreen]);

  return {
    isFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  };
}
