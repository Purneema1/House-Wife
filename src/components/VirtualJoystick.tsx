import React, { useRef, useState } from 'react';
import { JoystickInput } from './GameScene';

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<JoystickInput>;
  scale?: number;
  offsetY?: number;
}

function getBaseSizeClasses(scale: number): { outer: string; knob: string; dot: string } {
  if (scale <= 0.85) {
    return {
      outer: 'w-20 h-20 sm:w-24 sm:h-24',
      knob: 'w-8 h-8 sm:w-10 sm:h-10',
      dot: 'w-2.5 h-2.5 sm:w-3 sm:h-3',
    };
  }
  if (scale <= 0.95) {
    return {
      outer: 'w-22 h-22 sm:w-28 sm:h-28',
      knob: 'w-9 h-9 sm:w-12 sm:h-12',
      dot: 'w-3 h-3 sm:w-3.5 sm:h-3.5',
    };
  }
  if (scale >= 1.25) {
    return {
      outer: 'w-32 h-32 sm:w-40 sm:h-40',
      knob: 'w-14 h-14 sm:w-16 sm:h-16',
      dot: 'w-4 h-4 sm:w-5 sm:h-5',
    };
  }
  if (scale >= 1.1) {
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

function getBottomOffsetClass(offsetY: number): string {
  if (offsetY >= 42) return 'mb-12';
  if (offsetY >= 30) return 'mb-9';
  if (offsetY >= 18) return 'mb-6';
  if (offsetY >= 6) return 'mb-3';
  return 'mb-0';
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  joystickRef,
  scale = 1,
  offsetY = 0,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const sizeCls = getBaseSizeClasses(scale);
  const offsetCls = getBottomOffsetClass(offsetY);

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxRadius = Math.max(24, rect.width * 0.34);
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    joystickRef.current = {
      dx: dx / maxRadius,
      dy: dy / maxRadius,
      active: true,
    };
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    joystickRef.current = { dx: 0, dy: 0, active: false };
  };

  return (
    <div
      ref={baseRef}
      role="application"
      aria-label="Movement Joystick"
      onPointerDown={(e) => {
        e.stopPropagation();
        if (pointerIdRef.current !== null) return;
        pointerIdRef.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId !== pointerIdRef.current) return;
        resetStick();
      }}
      className={`relative ${sizeCls.outer} ${offsetCls} rounded-full bg-slate-900/55 border-2 border-white/30 flex items-center justify-center touch-none select-none shadow-xl transition-[width,height,margin] duration-150`}
    >
      {/* Crosshair guide */}
      <div className="absolute inset-2.5 sm:inset-3 rounded-full border border-white/15 pointer-events-none" />
      <div
        className={`${sizeCls.knob} rounded-full bg-amber-400 border-2 border-white shadow-lg flex items-center justify-center pointer-events-none transition-transform duration-75`}
        style={{
          transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
        }}
      >
        <div className={`${sizeCls.dot} rounded-full bg-white/70`} />
      </div>
    </div>
  );
};
