import React from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Move,
  RotateCcw,
  X,
} from 'lucide-react';
import { HUD_BUTTON_META } from '../game/hudLayout';
import { sound } from '../game/sound';
import {
  HudButtonConfig,
  HudButtonId,
  HudLayoutMap,
  JoystickColorTheme,
} from '../game/types';

interface HudCustomizerToolbarProps {
  layout: HudLayoutMap;
  selectedId: HudButtonId;
  joystickSensitivity: number;
  joystickColor: JoystickColorTheme;
  dockTop: boolean;
  collapsed: boolean;
  onSelectId: (id: HudButtonId) => void;
  onUpdateButton: (id: HudButtonId, patch: Partial<HudButtonConfig>) => void;
  onUpdateJoystickExtra: (patch: {
    joystickSensitivity?: number;
    joystickColor?: JoystickColorTheme;
  }) => void;
  onToggleDock: () => void;
  onToggleCollapsed: () => void;
  onResetAll: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export const HudCustomizerToolbar: React.FC<HudCustomizerToolbarProps> = ({
  layout,
  selectedId,
  joystickSensitivity,
  joystickColor,
  dockTop,
  collapsed,
  onSelectId,
  onUpdateButton,
  onUpdateJoystickExtra,
  onToggleDock,
  onToggleCollapsed,
  onResetAll,
  onCancel,
  onSave,
}) => {
  const meta = HUD_BUTTON_META.find((m) => m.id === selectedId) ?? HUD_BUTTON_META[0];
  const cfg = layout[selectedId];

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className={`pointer-events-none fixed inset-x-0 z-40 px-2 sm:px-4 flex justify-center ${
        dockTop
          ? 'top-[max(0.5rem,env(safe-area-inset-top))] sm:top-3'
          : 'bottom-[max(0.5rem,env(safe-area-inset-bottom))] sm:bottom-3'
      }`}
    >
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl bg-slate-950/92 backdrop-blur-md border border-amber-400/50 shadow-2xl text-white overflow-hidden">
        {/* Compact Header */}
        <div className="px-3 py-2 bg-slate-900/90 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-orange-500/25 border border-orange-400/50 flex items-center justify-center shrink-0">
              <Move className="w-3.5 h-3.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-xs sm:text-sm leading-tight truncate text-amber-200">
                Customize Game Display ({meta.label})
              </div>
              <div className="text-[10px] text-slate-300 truncate">
                Drag any button anywhere on screen · {meta.hint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onToggleDock();
              }}
              title={dockTop ? 'Move toolbar to bottom' : 'Move toolbar to top'}
              className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap"
            >
              {dockTop ? (
                <>
                  <ArrowDownToLine className="w-3 h-3 text-sky-300" />
                  <span className="hidden sm:inline">Bottom</span>
                </>
              ) : (
                <>
                  <ArrowUpToLine className="w-3 h-3 text-sky-300" />
                  <span className="hidden sm:inline">Top</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onToggleCollapsed();
              }}
              title={collapsed ? 'Expand options' : 'Minimize panel to drag freely'}
              className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center gap-1 whitespace-nowrap"
            >
              {collapsed ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
                  <span>Options</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-amber-300" />
                  <span>Hide</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Selector + Per-Button Sliders */}
        {!collapsed && (
          <div className="p-2.5 sm:p-3 space-y-2.5">
            {/* Button Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x pb-0.5 game-scroll">
              {HUD_BUTTON_META.map((item) => {
                const isSelected = item.id === selectedId;
                const isHidden = layout[item.id].visible === false;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sound.playTap();
                      onSelectId(item.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap shrink-0 transition ${
                      isSelected
                        ? 'bg-orange-500 border-amber-200 text-white shadow'
                        : isHidden
                          ? 'bg-slate-900/70 border-white/10 text-slate-400'
                          : 'bg-white/10 border-white/15 text-slate-100 hover:bg-white/20'
                    }`}
                  >
                    {item.label}
                    {isHidden ? ' (Off)' : ''}
                  </button>
                );
              })}
            </div>

            {/* Size + Opacity + Hide Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Size</span>
                  <span className="font-mono-num font-bold text-amber-300">
                    {Math.round(cfg.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={cfg.scale}
                  onChange={(e) =>
                    onUpdateButton(selectedId, { scale: Number(e.target.value) })
                  }
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: 'S', val: 0.8 },
                    { label: 'M', val: 1.0 },
                    { label: 'L', val: 1.15 },
                    { label: 'XL', val: 1.3 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onUpdateButton(selectedId, { scale: p.val });
                      }}
                      className={`py-1 rounded-lg text-[10px] font-bold ${
                        Math.abs(cfg.scale - p.val) < 0.06
                          ? 'bg-orange-500 text-white'
                          : 'bg-white/10 text-slate-200 hover:bg-white/20'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-1.5 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">Transparency</span>
                    <span className="font-mono-num font-bold text-amber-300">
                      {Math.round(cfg.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.45}
                    max={1.0}
                    step={0.05}
                    value={cfg.opacity}
                    onChange={(e) =>
                      onUpdateButton(selectedId, { opacity: Number(e.target.value) })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] text-slate-300 font-mono-num">
                    Pos: {cfg.xPct}% × {cfg.yPct}%
                  </span>
                  {meta.canHide && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onUpdateButton(selectedId, { visible: !cfg.visible });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 whitespace-nowrap ${
                        cfg.visible
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {cfg.visible ? (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Extra Joystick Controls when Joystick is selected */}
            {selectedId === 'joystick' && (
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-1 min-w-[170px]">
                  <span className="font-semibold text-slate-200 whitespace-nowrap">
                    Speed {joystickSensitivity.toFixed(1)}x
                  </span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.5}
                    step={0.1}
                    value={joystickSensitivity}
                    onChange={(e) =>
                      onUpdateJoystickExtra({
                        joystickSensitivity: Number(e.target.value),
                      })
                    }
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'amber', cls: 'bg-amber-400' },
                      { id: 'sky', cls: 'bg-sky-400' },
                      { id: 'emerald', cls: 'bg-emerald-400' },
                      { id: 'rose', cls: 'bg-rose-400' },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-label={`Joystick color ${c.id}`}
                      onClick={() => {
                        sound.playTap();
                        onUpdateJoystickExtra({ joystickColor: c.id });
                      }}
                      className={`w-6 h-6 rounded-full ${c.cls} border-2 transition ${
                        joystickColor === c.id
                          ? 'border-white scale-110 shadow'
                          : 'border-slate-800 opacity-75'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-3 py-2 bg-slate-900/80 border-t border-white/10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onResetAll();
            }}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap min-h-[38px]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
            <span>Reset All</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onCancel();
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-xs font-bold flex items-center gap-1 whitespace-nowrap min-h-[38px]"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playCoin();
                onSave();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-display font-bold flex items-center gap-1.5 shadow-lg whitespace-nowrap min-h-[38px]"
            >
              <Check className="w-4 h-4" />
              <span>Save Layout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
