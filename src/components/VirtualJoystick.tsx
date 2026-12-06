import React, { useRef, useState } from 'react';
import { JoystickInput } from './GameScene';

interface VirtualJoystickProps {
  joystickRef: React.MutableRefObject<JoystickInput>;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ joystickRef }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const maxRadius = Math.max(28, rect.width * 0.34);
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
      className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-slate-900/55 border-2 border-white/30 flex items-center justify-center touch-none select-none shadow-xl"
    >
      {/* Crosshair guide */}
      <div className="absolute inset-2.5 sm:inset-3 rounded-full border border-white/15 pointer-events-none" />
      <div
        className="w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-amber-400 border-2 border-white shadow-lg flex items-center justify-center pointer-events-none transition-transform duration-75"
        style={{
          transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
        }}
      >
        <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-white/70" />
      </div>
    </div>
  );
};
