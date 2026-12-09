import { GameSettings, HudButtonConfig, HudButtonId, HudLayoutMap } from './types';

export interface HudButtonMeta {
  id: HudButtonId;
  label: string;
  hint: string;
  canHide: boolean;
}

export const HUD_BUTTON_META: HudButtonMeta[] = [
  { id: 'joystick', label: 'Joystick', hint: 'Walk & Steer stick', canHide: false },
  { id: 'interact', label: 'Action / Drive', hint: 'Do task / Enter or Exit vehicle', canHide: false },
  { id: 'jump', label: 'Jump / Horn', hint: 'Jump on foot / Car horn', canHide: false },
  { id: 'gas', label: 'GAS Pedal', hint: 'Accelerate speed while driving', canHide: false },
  { id: 'brake', label: 'BREK Pedal', hint: 'Brake & Reverse while driving', canHide: false },
  { id: 'shortcuts', label: 'Shortcuts Bar', hint: 'Shop, Upgrade, AI Talk, Office', canHide: true },
  { id: 'camera', label: 'Camera Zoom', hint: 'Zoom +/-, Reset & Settings', canHide: true },
];

export const DEFAULT_HUD_LAYOUT: HudLayoutMap = {
  joystick: { xPct: 16, yPct: 84, scale: 1, opacity: 0.9, visible: true, freePos: true },
  interact: { xPct: 84, yPct: 90, scale: 1, opacity: 1, visible: true, freePos: true },
  jump: { xPct: 58, yPct: 90, scale: 1, opacity: 1, visible: true, freePos: true },
  gas: { xPct: 86, yPct: 66, scale: 1, opacity: 1, visible: true, freePos: true },
  brake: { xPct: 64, yPct: 66, scale: 1, opacity: 1, visible: true, freePos: true },
  shortcuts: { xPct: 64, yPct: 78, scale: 1, opacity: 0.95, visible: true, freePos: true },
  camera: { xPct: 84, yPct: 26, scale: 1, opacity: 1, visible: true, freePos: false },
};

export function cloneHudLayout(layout: HudLayoutMap): HudLayoutMap {
  return {
    joystick: { ...layout.joystick },
    interact: { ...layout.interact },
    jump: { ...layout.jump },
    gas: { ...layout.gas },
    brake: { ...layout.brake },
    shortcuts: { ...layout.shortcuts },
    camera: { ...layout.camera },
  };
}

export function buildHudLayoutFromSettings(settings?: Partial<GameSettings>): HudLayoutMap {
  if (settings?.hudLayout) {
    return {
      joystick: { ...DEFAULT_HUD_LAYOUT.joystick, ...settings.hudLayout.joystick },
      interact: { ...DEFAULT_HUD_LAYOUT.interact, ...settings.hudLayout.interact },
      jump: { ...DEFAULT_HUD_LAYOUT.jump, ...settings.hudLayout.jump },
      gas: { ...DEFAULT_HUD_LAYOUT.gas, ...settings.hudLayout.gas },
      brake: { ...DEFAULT_HUD_LAYOUT.brake, ...settings.hudLayout.brake },
      shortcuts: { ...DEFAULT_HUD_LAYOUT.shortcuts, ...settings.hudLayout.shortcuts },
      camera: { ...DEFAULT_HUD_LAYOUT.camera, ...settings.hudLayout.camera },
    };
  }
  const base = cloneHudLayout(DEFAULT_HUD_LAYOUT);
  if (settings) {
    if (settings.joystickSide === 'right') {
      base.joystick.xPct = 84;
      base.interact.xPct = 16;
      base.jump.xPct = 42;
      base.gas.xPct = 14;
      base.brake.xPct = 36;
      base.shortcuts.xPct = 36;
    }
    if (typeof settings.joystickScale === 'number') base.joystick.scale = settings.joystickScale;
    if (typeof settings.joystickOpacity === 'number') base.joystick.opacity = settings.joystickOpacity;
    if (typeof settings.actionButtonsScale === 'number') {
      base.interact.scale = settings.actionButtonsScale;
      base.jump.scale = settings.actionButtonsScale;
    }
    if (typeof settings.actionButtonsOpacity === 'number') {
      base.interact.opacity = settings.actionButtonsOpacity;
      base.jump.opacity = settings.actionButtonsOpacity;
      base.gas.opacity = settings.actionButtonsOpacity;
      base.brake.opacity = settings.actionButtonsOpacity;
    }
    if (typeof settings.drivePedalsScale === 'number') {
      base.gas.scale = settings.drivePedalsScale;
      base.brake.scale = settings.drivePedalsScale;
    }
    if (typeof settings.shortcutsVisible === 'boolean') base.shortcuts.visible = settings.shortcutsVisible;
    if (typeof settings.shortcutsScale === 'number') base.shortcuts.scale = settings.shortcutsScale;
  }
  return base;
}

export function snapPct(pct: number, min = 6, max = 94): number {
  const clamped = Math.max(min, Math.min(max, pct));
  return Math.round(clamped / 2) * 2;
}

const LEFT_CLASSES: Record<number, string> = {
  6: 'left-[6%]',
  8: 'left-[8%]',
  10: 'left-[10%]',
  12: 'left-[12%]',
  14: 'left-[14%]',
  16: 'left-[16%]',
  18: 'left-[18%]',
  20: 'left-[20%]',
  22: 'left-[22%]',
  24: 'left-[24%]',
  26: 'left-[26%]',
  28: 'left-[28%]',
  30: 'left-[30%]',
  32: 'left-[32%]',
  34: 'left-[34%]',
  36: 'left-[36%]',
  38: 'left-[38%]',
  40: 'left-[40%]',
  42: 'left-[42%]',
  44: 'left-[44%]',
  46: 'left-[46%]',
  48: 'left-[48%]',
  50: 'left-[50%]',
  52: 'left-[52%]',
  54: 'left-[54%]',
  56: 'left-[56%]',
  58: 'left-[58%]',
  60: 'left-[60%]',
  62: 'left-[62%]',
  64: 'left-[64%]',
  66: 'left-[66%]',
  68: 'left-[68%]',
  70: 'left-[70%]',
  72: 'left-[72%]',
  74: 'left-[74%]',
  76: 'left-[76%]',
  78: 'left-[78%]',
  80: 'left-[80%]',
  82: 'left-[82%]',
  84: 'left-[84%]',
  86: 'left-[86%]',
  88: 'left-[88%]',
  90: 'left-[90%]',
  92: 'left-[92%]',
  94: 'left-[94%]',
};

const TOP_CLASSES: Record<number, string> = {
  8: 'top-[8%]',
  10: 'top-[10%]',
  12: 'top-[12%]',
  14: 'top-[14%]',
  16: 'top-[16%]',
  18: 'top-[18%]',
  20: 'top-[20%]',
  22: 'top-[22%]',
  24: 'top-[24%]',
  26: 'top-[26%]',
  28: 'top-[28%]',
  30: 'top-[30%]',
  32: 'top-[32%]',
  34: 'top-[34%]',
  36: 'top-[36%]',
  38: 'top-[38%]',
  40: 'top-[40%]',
  42: 'top-[42%]',
  44: 'top-[44%]',
  46: 'top-[46%]',
  48: 'top-[48%]',
  50: 'top-[50%]',
  52: 'top-[52%]',
  54: 'top-[54%]',
  56: 'top-[56%]',
  58: 'top-[58%]',
  60: 'top-[60%]',
  62: 'top-[62%]',
  64: 'top-[64%]',
  66: 'top-[66%]',
  68: 'top-[68%]',
  70: 'top-[70%]',
  72: 'top-[72%]',
  74: 'top-[74%]',
  76: 'top-[76%]',
  78: 'top-[78%]',
  80: 'top-[80%]',
  82: 'top-[82%]',
  84: 'top-[84%]',
  86: 'top-[86%]',
  88: 'top-[88%]',
  90: 'top-[90%]',
  92: 'top-[92%]',
  94: 'top-[94%]',
};

export function getHudPosClasses(cfg: HudButtonConfig): string {
  const x = snapPct(cfg.xPct, 6, 94);
  const y = snapPct(cfg.yPct, 8, 94);
  const leftCls = LEFT_CLASSES[x] ?? 'left-[50%]';
  const topCls = TOP_CLASSES[y] ?? 'top-[80%]';
  return `${leftCls} ${topCls} -translate-x-1/2 -translate-y-1/2`;
}

export function getHudScaleClass(scale: number): string {
  if (scale <= 0.78) return 'scale-75';
  if (scale <= 0.87) return 'scale-[0.85]';
  if (scale <= 0.94) return 'scale-90';
  if (scale <= 1.05) return 'scale-100';
  if (scale <= 1.15) return 'scale-110';
  if (scale <= 1.25) return 'scale-125';
  return 'scale-[1.35]';
}

export function getHudOpacityClass(opacity: number): string {
  if (opacity <= 0.48) return 'opacity-45';
  if (opacity <= 0.58) return 'opacity-55';
  if (opacity <= 0.68) return 'opacity-65';
  if (opacity <= 0.78) return 'opacity-75';
  if (opacity <= 0.88) return 'opacity-85';
  if (opacity <= 0.95) return 'opacity-95';
  return 'opacity-100';
}
