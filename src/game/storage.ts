import { createInitialGameState } from './catalog';
import { normalizeGardenState } from './garden';
import { buildHudLayoutFromSettings } from './hudLayout';
import { GameState } from './types';

const STORAGE_KEY = 'purnima_umesh_dream_life_v1';

export function hasSavedGame(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return Boolean(raw);
  } catch {
    return false;
  }
}

export function saveGameState(state: GameState): void {
  try {
    const payload: GameState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadGameState(): GameState {
  const base = createInitialGameState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const mergedSettings = {
      ...base.settings,
      ...(parsed.settings ?? {}),
      musicEnabled: parsed.settings?.musicEnabled ?? base.settings.musicEnabled ?? true,
      musicVolume: parsed.settings?.musicVolume ?? base.settings.musicVolume ?? 0.8,
    };
    if (!parsed.settings?.joystickCustomized && (parsed.settings?.joystickOffsetY ?? 0) === 0) {
      mergedSettings.joystickOffsetY = base.settings.joystickOffsetY;
      mergedSettings.joystickOffsetX = base.settings.joystickOffsetX;
    }
    mergedSettings.hudLayout = buildHudLayoutFromSettings(mergedSettings);
    return {
      ...base,
      ...parsed,
      diamonds: Math.max(0, Math.floor(Number(parsed.diamonds ?? base.diamonds ?? 0))),
      claimedPaymentSessions: Array.isArray(parsed.claimedPaymentSessions)
        ? parsed.claimedPaymentSessions.filter((s): s is string => typeof s === 'string')
        : [],
      equippedOutfit: parsed.equippedOutfit ?? base.equippedOutfit,
      equippedShoes: parsed.equippedShoes ?? base.equippedShoes,
      equippedSunglasses: parsed.equippedSunglasses ?? base.equippedSunglasses,
      groceries: { ...base.groceries, ...(parsed.groceries ?? {}) },
      pets: {
        fish: { ...base.pets.fish, ...(parsed.pets?.fish ?? {}) },
        cat: { ...base.pets.cat, ...(parsed.pets?.cat ?? {}) },
        dog: { ...base.pets.dog, ...(parsed.pets?.dog ?? {}) },
      },
      cookedMeals: { ...base.cookedMeals, ...(parsed.cookedMeals ?? {}) },
      umesh: {
        ...base.umesh,
        ...(parsed.umesh ?? {}),
        officeLevel: Math.max(1, Math.floor(Number(parsed.umesh?.officeLevel ?? base.umesh.officeLevel))),
        officeXp: Math.max(0, Math.floor(Number(parsed.umesh?.officeXp ?? base.umesh.officeXp))),
      },
      finances: { ...base.finances, ...(parsed.finances ?? {}) },
      settings: mergedSettings,
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : base.ownedItems,
      completedTasksToday: Array.isArray(parsed.completedTasksToday)
        ? parsed.completedTasksToday
        : base.completedTasksToday,
      weeklyChallenges: Array.isArray(parsed.weeklyChallenges)
        ? [
            ...parsed.weeklyChallenges,
            ...base.weeklyChallenges.filter(
              (bc) => !parsed.weeklyChallenges?.some((pc) => pc.id === bc.id)
            ),
          ]
        : base.weeklyChallenges,
      achievements: Array.isArray(parsed.achievements)
        ? [
            ...parsed.achievements,
            ...base.achievements.filter(
              (ba) => !parsed.achievements?.some((pa) => pa.id === ba.id)
            ),
          ]
        : base.achievements,
      festival: {
        eventsPlayed: parsed.festival?.eventsPlayed ?? base.festival?.eventsPlayed ?? 0,
        weeksCelebrated: Array.isArray(parsed.festival?.weeksCelebrated)
          ? parsed.festival!.weeksCelebrated
          : [],
        bestDanceScore: parsed.festival?.bestDanceScore ?? 0,
        bestStallScore: parsed.festival?.bestStallScore ?? 0,
        totalNeighborsServed: parsed.festival?.totalNeighborsServed ?? 0,
        lastPlayedDay: parsed.festival?.lastPlayedDay ?? 0,
      },
      garden: normalizeGardenState(parsed.garden),
    };
  } catch {
    return base;
  }
}

export function resetSavedGame(): GameState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialGameState();
}

export function formatGameClock(minutes: number): string {
  const normalized = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}
