import React, { useRef } from 'react';
import { JoystickColorTheme } from '../game/types';
import { JoystickInput } from './GameScene';

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<JoystickInput>;
  side?: 'left' | 'right';
  scale?: number;
  offsetY?: number;
  offsetX?: number;
  opacity?: number;
  color?: JoystickColorTheme;
  freePositioned?: boolean;
  disabled?: boolean;
}

function getBaseSizeClasses(scale: number): { outer: string; knob: string; dot: string } {
  if (scale <= 0.78) {
    return {
      outer: 'w-20 h-20 sm:w-24 sm:h-24',
      knob: 'w-8 h-8 sm:w-10 sm:h-10',
      dot: 'w-2.5 h-2.5 sm:w-3 sm:h-3',
    };
  }
  if (scale <= 0.9) {
    return {
      outer: 'w-22 h-22 sm:w-28 sm:h-28',
      knob: 'w-9 h-9 sm:w-12 sm:h-12',
      dot: 'w-3 h-3 sm:w-3.5 sm:h-3.5',
    };
  }
  if (scale >= 1.32) {
    return {
      outer: 'w-36 h-36 sm:w-44 sm:h-44',
      knob: 'w-15 h-15 sm:w-18 sm:h-18',
      dot: 'w-4.5 h-4.5 sm:w-5 sm:h-5',
    };
  }
  if (scale >= 1.2) {
    return {
      outer: 'w-32 h-32 sm:w-40 sm:h-40',
      knob: 'w-14 h-14 sm:w-16 sm:h-16',
      dot: 'w-4 h-4 sm:w-5 sm:h-5',
    };
  }
  if (scale >= 1.08) {
    return {
      outer: 'w-28 h-28 sm:w-36 sm:h-36',
      knob: 'w-12 h-12 sm:w-15 sm:h-15',
      dot: 'w-4 h-4 sm:w-4.5 sm:h-4.5',
    };
  }
  return {
    outer: 'w-24 h-24 sm:w-32 sm:h-32',
    knob: 'w-10 h-10 sm:w-14 sm:h-14',
    dot: 'w-3.5 h-3.5 sm:w-4 sm:h-4',
  };
}

const BOTTOM_OFFSET_CLASSES = [
  'mb-0',
  'mb-2',
  'mb-4',
  'mb-6',
  'mb-8',
  'mb-10',
  'mb-12',
  'mb-14',
  'mb-16',
  'mb-18',
  'mb-20',
  'mb-22',
  'mb-24',
  'mb-26',
  'mb-28',
  'mb-30',
  'mb-32',
  'mb-34',
] as const;

const LEFT_INSET_CLASSES = [
  'ml-0',
  'ml-2',
  'ml-4',
  'ml-6',
  'ml-8',
  'ml-10',
  'ml-12',
  'ml-14',
  'ml-16',
] as const;

const RIGHT_INSET_CLASSES = [
  'mr-0',
  'mr-2',
  'mr-4',
  'mr-6',
  'mr-8',
  'mr-10',
  'mr-12',
  'mr-14',
  'mr-16',
] as const;

function getBottomOffsetClass(offsetY: number): string {
  const idx = Math.max(0, Math.min(BOTTOM_OFFSET_CLASSES.length - 1, Math.round(offsetY / 8)));
  return BOTTOM_OFFSET_CLASSES[idx];
}

function getHorizontalOffsetClass(offsetX: number, side: 'left' | 'right'): string {
  const idx = Math.max(0, Math.min(LEFT_INSET_CLASSES.length - 1, Math.round(offsetX / 8)));
  return side === 'right' ? RIGHT_INSET_CLASSES[idx] : LEFT_INSET_CLASSES[idx];
}

function getOpacityClass(opacity: number): string {
  if (opacity <= 0.48) return 'opacity-45';
  if (opacity <= 0.58) return 'opacity-55';
  if (opacity <= 0.68) return 'opacity-65';
  if (opacity <= 0.78) return 'opacity-75';
  if (opacity <= 0.87) return 'opacity-85';
  if (opacity <= 0.94) return 'opacity-90';
  return 'opacity-100';
}

const COLOR_STYLES: Record<JoystickColorTheme, { ring: string; knob: string }> = {
  amber: {
    ring: 'bg-slate-900/60 border-amber-300/45',
    knob: 'bg-amber-400 border-white',
  },
  sky: {
    ring: 'bg-slate-900/60 border-sky-300/45',
    knob: 'bg-sky-400 border-white',
  },
  emerald: {
    ring: 'bg-slate-900/60 border-emerald-300/45',
    knob: 'bg-emerald-400 border-white',
  },
  rose: {
    ring: 'bg-slate-900/60 border-rose-300/45',
    knob: 'bg-rose-400 border-white',
  },
};

export const VirtualJoystick: React.FC<VirtualJoystickProps> = React.memo(
  ({
    joystickRef,
    side = 'left',
    scale = 1,
    offsetY = 56,
    offsetX = 12,
    opacity = 0.9,
    color = 'amber',
    freePositioned = false,
    disabled = false,
  }) => {
    const baseRef = useRef<HTMLDivElement | null>(null);
    const knobRef = useRef<HTMLDivElement | null>(null);
    const pointerIdRef = useRef<number | null>(null);
    const cachedBoundsRef = useRef<{ cx: number; cy: number; maxRadius: number } | null>(null);
    const sizeCls = getBaseSizeClasses(scale);
    const offsetYCls = freePositioned ? '' : getBottomOffsetClass(offsetY);
    const offsetXCls = freePositioned ? '' : getHorizontalOffsetClass(offsetX, side);
    const opacityCls = freePositioned ? '' : getOpacityClass(opacity);
    const theme = COLOR_STYLES[color] ?? COLOR_STYLES.amber;

    const measureBounds = () => {
      const el = baseRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const bounds = {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        maxRadius: Math.max(24, rect.width * 0.34),
      };
      cachedBoundsRef.current = bounds;
      return bounds;
    };

    const updateStick = (clientX: number, clientY: number) => {
      const bounds = cachedBoundsRef.current ?? measureBounds();
      if (!bounds) return;
      const { cx, cy, maxRadius } = bounds;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      if (knobRef.current) {
        knobRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }
      const nextInput = joystickRef.current;
      nextInput.dx = dx / maxRadius;
      nextInput.dy = dy / maxRadius;
      nextInput.active = true;
    };

    const resetStick = () => {
      pointerIdRef.current = null;
      cachedBoundsRef.current = null;
      if (knobRef.current) {
        knobRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
      const nextInput = joystickRef.current;
      nextInput.dx = 0;
      nextInput.dy = 0;
      nextInput.active = false;
    };

    return (
      <div
        ref={baseRef}
        role="application"
        aria-label="Movement Joystick"
        onPointerDown={(e) => {
          if (disabled) return;
          e.stopPropagation();
          if (pointerIdRef.current !== null) return;
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          measureBounds();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (disabled || e.pointerId !== pointerIdRef.current) return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (disabled || e.pointerId !== pointerIdRef.current) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (disabled || e.pointerId !== pointerIdRef.current) return;
          resetStick();
        }}
        className={`relative ${sizeCls.outer} ${offsetYCls} ${offsetXCls} ${opacityCls} ${theme.ring} rounded-full border-2 flex items-center justify-center touch-none select-none shadow-xl transition-[width,height,margin,opacity] duration-150`}
      >
        {/* Crosshair guide */}
        <div className="absolute inset-2.5 sm:inset-3 rounded-full border border-white/15 pointer-events-none" />
        <div
          ref={knobRef}
          className={`${sizeCls.knob} ${theme.knob} rounded-full border-2 shadow-lg flex items-center justify-center pointer-events-none will-change-transform`}
          style={{
            transform: 'translate3d(0px, 0px, 0)',
          }}
        >
          <div className={`${sizeCls.dot} rounded-full bg-white/75`} />
        </div>
      </div>
    );
  }
);

