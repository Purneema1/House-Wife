import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Heart,
  Music,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  DANCE_LANES,
  DanceLaneId,
  FESTIVAL_DISHES,
  FESTIVAL_NEIGHBORS,
  FestivalDishId,
  FestivalResultPayload,
  getFestivalSchedule,
} from '../game/festival';
import { sound } from '../game/sound';
import { GameState } from '../game/types';

type FestivalPhase = 'LOBBY' | 'DANCE' | 'TRANSITION' | 'STALL' | 'SUMMARY';
type FestivalPlayMode = 'full' | 'dance_only' | 'stall_only';

interface FallingBeatNote {
  id: number;
  laneIdx: number;
  yPct: number; // 0 (top) .. 105 (past bottom)
  hit: boolean;
}

interface StallOrder {
  id: number;
  neighbor: string;
  items: FestivalDishId[];
  patiencePct: number; // 100 -> 0
}

interface FestivalMiniGameProps {
  gameState: GameState;
  onFinish: (result: FestivalResultPayload) => void;
  onClose: () => void;
}

const DANCE_DURATION_SEC = 22;
const STALL_DURATION_SEC = 28;
const HIT_CENTER_PCT = 82;

function hasRequiredDishes(tray: FestivalDishId[], required: FestivalDishId[]): boolean {
  const counts: Partial<Record<FestivalDishId, number>> = {};
  for (const item of tray) {
    counts[item] = (counts[item] ?? 0) + 1;
  }
  for (const req of required) {
    const avail = counts[req] ?? 0;
    if (avail <= 0) return false;
    counts[req] = avail - 1;
  }
  return true;
}

function consumeDishesFromTray(
  tray: FestivalDishId[],
  required: FestivalDishId[]
): FestivalDishId[] {
  const remaining = [...tray];
  for (const req of required) {
    const idx = remaining.indexOf(req);
    if (idx !== -1) {
      remaining.splice(idx, 1);
    }
  }
  return remaining;
}

export const FestivalMiniGame: React.FC<FestivalMiniGameProps> = ({
  gameState,
  onFinish,
  onClose,
}) => {
  const schedule = useMemo(() => getFestivalSchedule(gameState.day), [gameState.day]);
  const festStats = gameState.festival;

  const [phase, setPhase] = useState<FestivalPhase>('LOBBY');
  const [playMode, setPlayMode] = useState<FestivalPlayMode>('full');

  // Dance state
  const [danceTimeLeft, setDanceTimeLeft] = useState(DANCE_DURATION_SEC);
  const [danceScore, setDanceScore] = useState(0);
  const [danceStreak, setDanceStreak] = useState(0);
  const [danceMaxStreak, setDanceMaxStreak] = useState(0);
  const [danceNotes, setDanceNotes] = useState<FallingBeatNote[]>([]);
  const [dancePose, setDancePose] = useState<DanceLaneId | null>(null);
  const [danceBanner, setDanceBanner] = useState<{
    text: string;
    tone: 'perfect' | 'good' | 'miss';
  } | null>(null);

  // Refs for real-time 60fps dance loop
  const notesRef = useRef<FallingBeatNote[]>([]);
  const nextNoteIdRef = useRef(1);
  const danceScoreRef = useRef(0);
  const danceStreakRef = useRef(0);
  const danceMaxStreakRef = useRef(0);
  const poseTimerRef = useRef<number | null>(null);

  // Food Stall state
  const [stallTimeLeft, setStallTimeLeft] = useState(STALL_DURATION_SEC);
  const [stallRevenue, setStallRevenue] = useState(0);
  const [neighborsServed, setNeighborsServed] = useState(0);
  const [stallCombo, setStallCombo] = useState(0);
  const [tray, setTray] = useState<FestivalDishId[]>([]);
  const [orders, setOrders] = useState<StallOrder[]>([]);
  const [stallFlash, setStallFlash] = useState<string | null>(null);
  const nextOrderIdRef = useRef(1);

  const createRandomOrder = useCallback((): StallOrder => {
    const id = nextOrderIdRef.current++;
    const neighbor =
      FESTIVAL_NEIGHBORS[(id + Math.floor(Math.random() * 3)) % FESTIVAL_NEIGHBORS.length];
    const dishIds = FESTIVAL_DISHES.map((d) => d.id);
    const first = dishIds[Math.floor(Math.random() * dishIds.length)];
    const wantsTwo = Math.random() < 0.55;
    const items: FestivalDishId[] = wantsTwo
      ? [first, dishIds[Math.floor(Math.random() * dishIds.length)]]
      : [first];
    return {
      id,
      neighbor,
      items,
      patiencePct: 100,
    };
  }, []);

  const startDanceRound = useCallback((mode: FestivalPlayMode) => {
    sound.playTap();
    setPlayMode(mode);
    notesRef.current = [];
    nextNoteIdRef.current = 1;
    danceScoreRef.current = 0;
    danceStreakRef.current = 0;
    danceMaxStreakRef.current = 0;
    setDanceNotes([]);
    setDanceScore(0);
    setDanceStreak(0);
    setDanceMaxStreak(0);
    setDanceTimeLeft(DANCE_DURATION_SEC);
    setDanceBanner(null);
    setDancePose(null);
    setPhase('DANCE');
  }, []);

  const startStallRound = useCallback(
    (mode: FestivalPlayMode, keepDanceScore = false) => {
      sound.playTap();
      setPlayMode(mode);
      if (!keepDanceScore) {
        danceScoreRef.current = 0;
        setDanceScore(0);
        setDanceMaxStreak(0);
      }
      setStallTimeLeft(STALL_DURATION_SEC);
      setStallRevenue(0);
      setNeighborsServed(0);
      setStallCombo(0);
      setTray([]);
      setStallFlash(null);
      nextOrderIdRef.current = 1;
      setOrders([createRandomOrder(), createRandomOrder(), createRandomOrder()]);
      setPhase('STALL');
    },
    [createRandomOrder]
  );

  // Trigger a dance lane hit (mouse/touch or keyboard)
  const handleDanceHit = useCallback((laneIdx: number) => {
    const lane = DANCE_LANES[laneIdx];
    if (!lane) return;

    setDancePose(lane.id);
    if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
    poseTimerRef.current = window.setTimeout(() => setDancePose(null), 220);

    const candidates = notesRef.current.filter(
      (n) => !n.hit && n.laneIdx === laneIdx && Math.abs(n.yPct - HIT_CENTER_PCT) <= 16
    );
    candidates.sort(
      (a, b) => Math.abs(a.yPct - HIT_CENTER_PCT) - Math.abs(b.yPct - HIT_CENTER_PCT)
    );

    const target = candidates[0];
    if (!target) {
      danceStreakRef.current = 0;
      setDanceStreak(0);
      setDanceBanner({ text: 'Off Beat', tone: 'miss' });
      sound.playFestivalBeat(laneIdx, 'miss');
      return;
    }

    target.hit = true;
    const dist = Math.abs(target.yPct - HIT_CENTER_PCT);
    const isPerfect = dist <= 8;
    const nextStreak = danceStreakRef.current + 1;
    danceStreakRef.current = nextStreak;
    if (nextStreak > danceMaxStreakRef.current) {
      danceMaxStreakRef.current = nextStreak;
      setDanceMaxStreak(nextStreak);
    }

    const pts = (isPerfect ? 100 : 60) + Math.min(80, nextStreak * 8);
    danceScoreRef.current += pts;
    setDanceScore(danceScoreRef.current);
    setDanceStreak(nextStreak);
    setDanceBanner({
      text: isPerfect ? `Perfect! +${pts}` : `Good! +${pts}`,
      tone: isPerfect ? 'perfect' : 'good',
    });
    sound.playFestivalBeat(laneIdx, isPerfect ? 'perfect' : 'good');
  }, []);

  // Dance loop & keyboard controls
  useEffect(() => {
    if (phase !== 'DANCE') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        handleDanceHit(0);
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        handleDanceHit(1);
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        handleDanceHit(2);
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        handleDanceHit(3);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const startMs = performance.now();
    let lastFrameMs = startMs;
    let lastSpawnMs = startMs - 400;
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.06, Math.max(0.005, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      const elapsedSec = (now - startMs) / 1000;
      const remaining = Math.max(0, Math.ceil(DANCE_DURATION_SEC - elapsedSec));
      setDanceTimeLeft(remaining);

      if (elapsedSec >= DANCE_DURATION_SEC) {
        sound.playSuccess();
        setPhase(playMode === 'full' ? 'TRANSITION' : 'SUMMARY');
        return;
      }

      // Spawn beat markers every ~580ms while > 1.8s remains
      if (elapsedSec < DANCE_DURATION_SEC - 1.8 && now - lastSpawnMs >= 580) {
        lastSpawnMs = now;
        const laneIdx = Math.floor(Math.random() * 4);
        notesRef.current.push({
          id: nextNoteIdRef.current++,
          laneIdx,
          yPct: -4,
          hit: false,
        });
      }

      // Advance notes down the lanes (~46% height per second)
      let missedAny = false;
      const nextList: FallingBeatNote[] = [];
      for (let i = 0; i < notesRef.current.length; i++) {
        const n = notesRef.current[i];
        if (n.hit) continue;
        n.yPct += dt * 46;
        if (n.yPct > 100) {
          missedAny = true;
          continue;
        }
        nextList.push(n);
      }
      notesRef.current = nextList;
      if (missedAny && danceStreakRef.current > 0) {
        danceStreakRef.current = 0;
        setDanceStreak(0);
      }
      setDanceNotes([...nextList]);

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(rafId);
    };
  }, [phase, playMode, handleDanceHit]);

  // Food Stall timer & neighbor patience tick
  useEffect(() => {
    if (phase !== 'STALL') return;
    const startMs = performance.now();
    let lastTick = startMs;

    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;

      const elapsed = (now - startMs) / 1000;
      const remaining = Math.max(0, Math.ceil(STALL_DURATION_SEC - elapsed));
      setStallTimeLeft(remaining);

      if (elapsed >= STALL_DURATION_SEC) {
        window.clearInterval(timer);
        sound.playSuccess();
        setPhase('SUMMARY');
        return;
      }

      setOrders((prev) =>
        prev.map((order) => {
          const nextPatience = order.patiencePct - dt * 7.2; // ~14 seconds per neighbor
          if (nextPatience <= 0) {
            setStallCombo(0);
            return createRandomOrder();
          }
          return { ...order, patiencePct: nextPatience };
        })
      );
    }, 100);

    return () => window.clearInterval(timer);
  }, [phase, createRandomOrder]);

  useEffect(() => {
    return () => {
      if (poseTimerRef.current) window.clearTimeout(poseTimerRef.current);
    };
  }, []);

  const handlePrepDish = (dishId: FestivalDishId) => {
    sound.playTap();
    setTray((prev) => {
      if (prev.length >= 4) {
        return [...prev.slice(1), dishId];
      }
      return [...prev, dishId];
    });
  };

  const handleServeOrder = (order: StallOrder) => {
    if (!hasRequiredDishes(tray, order.items)) {
      sound.playTap();
      setStallFlash('Prep matching dishes on Purnima’s tray first!');
      return;
    }

    sound.playFestivalServe();
    const basePrice = order.items.reduce((sum, dishId) => {
      const def = FESTIVAL_DISHES.find((d) => d.id === dishId);
      return sum + (def?.price ?? 10);
    }, 0);
    const nextCombo = stallCombo + 1;
    const speedTip = order.patiencePct > 55 ? 6 : 2;
    const comboTip = Math.min(12, (nextCombo - 1) * 2);
    const earned = basePrice + speedTip + comboTip;

    setTray((prev) => consumeDishesFromTray(prev, order.items));
    setStallRevenue((r) => r + earned);
    setNeighborsServed((c) => c + 1);
    setStallCombo(nextCombo);
    setStallFlash(`Served ${order.neighbor}! +$${earned}`);
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? createRandomOrder() : o))
    );
  };

  // Final calculated rewards
  const summaryResult = useMemo<FestivalResultPayload>(() => {
    const danceCoins = Math.round(danceScore / 22);
    const baseTotal = 25 + danceCoins + stallRevenue;
    const totalCoins = Math.round(baseTotal * schedule.rewardMultiplier);
    const totalXp = Math.round(
      (24 + Math.round(danceScore / 45) + neighborsServed * 8) *
        schedule.rewardMultiplier
    );
    const happinessGain = Math.min(
      25,
      8 + Math.round(danceScore / 240) + neighborsServed * 2
    );
    const followersGain = Math.round(
      (12 + Math.round(danceScore / 65) + neighborsServed * 4) *
        schedule.rewardMultiplier
    );
    const likesGain = followersGain * 3;

    return {
      danceScore,
      stallRevenue,
      neighborsServed,
      totalCoins,
      totalXp,
      happinessGain,
      followersGain,
      likesGain,
      isGrandDay: schedule.isGrandFestivalDay,
      weekNumber: schedule.weekNumber,
    };
  }, [
    danceScore,
    stallRevenue,
    neighborsServed,
    schedule.rewardMultiplier,
    schedule.isGrandFestivalDay,
    schedule.weekNumber,
  ]);

  const dishLookup = useMemo(() => {
    const map = new Map(FESTIVAL_DISHES.map((d) => [d.id, d]));
    return map;
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92dvh] flex flex-col rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 bg-gradient-to-r from-amber-600/35 via-rose-600/30 to-slate-900 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
              <span>Week {schedule.weekNumber} Neighborhood Festival</span>
              <span aria-hidden="true">·</span>
              <span>
                {schedule.isGrandFestivalDay
                  ? 'Grand Festival Day (2x Rewards)'
                  : `Grand Day in ${schedule.daysUntilGrandFestival}d`}
              </span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate">
              {schedule.themeTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onClose();
            }}
            aria-label="Close Neighborhood Festival"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 shrink-0 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 game-scroll">
          {phase === 'LOBBY' && (
            <>
              <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm sm:text-base text-amber-300">
                    Purnima &amp; Umesh Together
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-300">
                    Day {gameState.day} ({schedule.dayOfWeek}/7)
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Join the neighborhood courtyard for folk dancing to the madal beat and run a lively momo &amp; sel roti food stall with Anu, Sita, Maya, and friends.
                </p>
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 font-mono tabular-nums">
                  <span>Best Dance: {festStats?.bestDanceScore ?? 0}</span>
                  <span aria-hidden="true">·</span>
                  <span>Neighbors Fed: {festStats?.totalNeighborsServed ?? 0}</span>
                  <span aria-hidden="true">·</span>
                  <span>Events: {festStats?.eventsPlayed ?? 0}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startDanceRound('full')}
                className="w-full py-3.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 active:scale-98 transition min-h-[48px]"
              >
                <PartyPopper className="w-5 h-5 shrink-0" />
                <span>Start Full Festival (Dance + Food Stalls)</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => startDanceRound('dance_only')}
                  className="p-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-white/15 text-left space-y-1.5 transition active:scale-98 min-h-[48px]"
                >
                  <div className="flex items-center gap-2 text-rose-300 font-display font-bold text-sm">
                    <Music className="w-4 h-4 shrink-0" />
                    <span>Community Dancing</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Hit the 4-lane madal rhythm cues so Purnima &amp; Umesh nail the folk dance!
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => startStallRound('stall_only', false)}
                  className="p-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-white/15 text-left space-y-1.5 transition active:scale-98 min-h-[48px]"
                >
                  <div className="flex items-center gap-2 text-emerald-300 font-display font-bold text-sm">
                    <Utensils className="w-4 h-4 shrink-0" />
                    <span>Food Stalls</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Purnima cooks momos, sel roti &amp; chiya while Umesh serves neighbors fast!
                  </p>
                </button>
              </div>
            </>
          )}

          {phase === 'DANCE' && (
            <div className="space-y-3">
              {/* Top Score Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-white/10 text-xs font-mono tabular-nums">
                <span className="text-amber-300 font-bold">Time: {danceTimeLeft}s</span>
                <span className="text-white font-bold">Score: {danceScore}</span>
                <span className="text-emerald-300 font-bold">Streak: {danceStreak}x</span>
              </div>

              {/* Animated Stage Duo Preview */}
              <div className="relative rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border border-white/10 p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  {/* Purnima & Umesh Animated Dancers */}
                  <div className="flex items-end gap-2">
                    <div
                      className={`flex flex-col items-center transition-transform duration-150 ${
                        dancePose === 'left'
                          ? '-translate-x-2 -rotate-6'
                          : dancePose === 'right'
                            ? 'translate-x-2 rotate-6'
                            : dancePose === 'twirl'
                              ? '-translate-y-2 scale-105'
                              : dancePose === 'clap'
                                ? '-translate-y-1'
                                : ''
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-rose-400 flex items-center justify-center text-[10px] font-bold text-slate-900">
                        P
                      </div>
                      <div className="w-6 h-5 rounded-t-lg bg-rose-500 border border-rose-300/60" />
                    </div>
                    <div
                      className={`flex flex-col items-center transition-transform duration-150 ${
                        dancePose === 'left'
                          ? '-translate-x-1.5 -rotate-3'
                          : dancePose === 'right'
                            ? 'translate-x-1.5 rotate-3'
                            : dancePose === 'twirl'
                              ? '-translate-y-2 scale-105'
                              : dancePose === 'clap'
                                ? '-translate-y-1'
                                : ''
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-sky-400 flex items-center justify-center text-[10px] font-bold text-slate-900">
                        U
                      </div>
                      <div className="w-6 h-5 rounded-t-lg bg-sky-600 border border-sky-300/60" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">
                      Purnima &amp; Umesh Folk Dance
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Tap each lane when the beat enters the target bar
                    </div>
                  </div>
                </div>

                {danceBanner && (
                  <div
                    className={`text-xs font-bold shrink-0 ${
                      danceBanner.tone === 'perfect'
                        ? 'text-amber-300'
                        : danceBanner.tone === 'good'
                          ? 'text-emerald-300'
                          : 'text-rose-400'
                    }`}
                  >
                    {danceBanner.text}
                  </div>
                )}
              </div>

              {/* 4-Lane Rhythm Track */}
              <div className="relative h-44 sm:h-48 rounded-2xl bg-slate-950 border border-white/15 grid grid-cols-4 overflow-hidden select-none">
                {/* Target Hit Zone Bar */}
                <div
                  className="pointer-events-none absolute inset-x-0 h-8 bg-amber-400/15 border-y-2 border-amber-300/70"
                  style={{ top: `calc(${HIT_CENTER_PCT}% - 16px)` }}
                />

                {DANCE_LANES.map((lane, laneIdx) => (
                  <div
                    key={lane.id}
                    className="relative border-r last:border-r-0 border-white/10 h-full"
                  >
                    {danceNotes
                      .filter((n) => n.laneIdx === laneIdx)
                      .map((n) => (
                        <div
                          key={n.id}
                          style={{ top: `calc(${n.yPct}% - 12px)` }}
                          className={`absolute left-1/2 -translate-x-1/2 w-10 sm:w-12 h-6 rounded-lg ${lane.barColor} shadow-md border border-white/60 flex items-center justify-center text-[10px] font-extrabold text-slate-950`}
                        >
                          {lane.label}
                        </div>
                      ))}
                  </div>
                ))}
              </div>

              {/* Touch / Keyboard Dance Pad Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {DANCE_LANES.map((lane, idx) => (
                  <button
                    key={lane.id}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleDanceHit(idx);
                    }}
                    className={`min-h-[52px] py-2 px-1 rounded-xl border-2 font-display font-bold text-xs sm:text-sm flex flex-col items-center justify-center active:scale-95 transition touch-manipulation ${lane.btnColor}`}
                  >
                    <span>{lane.label}</span>
                    <span className="text-[10px] opacity-75 hidden sm:inline">
                      [{lane.keyHint}]
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'TRANSITION' && (
            <div className="py-5 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display text-xl font-bold text-white">
                  Folk Dance Complete!
                </h4>
                <p className="text-sm text-slate-300 font-mono tabular-nums">
                  Dance Score: {danceScore} · Max Streak: {danceMaxStreak}x
                </p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  The crowd loved your performance! Next, head over to your family stall so Purnima can cook and Umesh can serve hungry neighbors.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startStallRound('full', true)}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-display font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 active:scale-98 transition min-h-[48px]"
              >
                <Utensils className="w-5 h-5" />
                <span>Open Family Food Stall!</span>
              </button>
            </div>
          )}

          {phase === 'STALL' && (
            <div className="space-y-3">
              {/* Stall Status Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-white/10 text-xs font-mono tabular-nums">
                <span className="text-amber-300 font-bold">Time: {stallTimeLeft}s</span>
                <span className="text-emerald-300 font-bold">Stall: ${stallRevenue}</span>
                <span className="text-sky-300 font-bold">
                  Served: {neighborsServed} · {stallCombo}x
                </span>
              </div>

              {stallFlash && (
                <div className="text-xs font-semibold text-center text-amber-200">
                  {stallFlash}
                </div>
              )}

              {/* Active Neighbor Orders (Tap to Serve with Umesh) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <Users className="w-3.5 h-3.5 text-sky-300" />
                    <span>Neighbor Orders (Tap ready order to serve)</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {orders.map((order) => {
                    const ready = hasRequiredDishes(tray, order.items);
                    const lowPatience = order.patiencePct < 32;
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => handleServeOrder(order)}
                        className={`p-3 rounded-2xl border text-left transition active:scale-98 flex flex-col justify-between gap-2 min-h-[96px] ${
                          ready
                            ? 'bg-emerald-500/20 border-emerald-400 shadow-lg'
                            : 'bg-slate-800/80 border-white/15 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-xs text-white truncate">
                            {order.neighbor}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              ready
                                ? 'text-emerald-300'
                                : lowPatience
                                  ? 'text-rose-300'
                                  : 'text-slate-400'
                            }`}
                          >
                            {ready ? 'Serve!' : lowPatience ? 'Hurry' : 'Waiting'}
                          </span>
                        </div>

                        <div className="space-y-1">
                          {order.items.map((dishId, i) => {
                            const dish = dishLookup.get(dishId);
                            return (
                              <div
                                key={`${order.id}-${i}`}
                                className={`text-xs font-semibold ${
                                  dish?.accentText ?? 'text-slate-200'
                                }`}
                              >
                                • {dish?.shortName ?? dishId}
                              </div>
                            );
                          })}
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-100 ${
                              lowPatience
                                ? 'bg-rose-500'
                                : ready
                                  ? 'bg-emerald-400'
                                  : 'bg-amber-400'
                            }`}
                            style={{ width: `${Math.max(4, order.patiencePct)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Purnima's Counter Tray */}
              <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Purnima’s Serving Tray ({tray.length}/4)
                  </span>
                  {tray.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        setTray([]);
                      }}
                      className="text-[11px] font-semibold text-rose-300 hover:text-rose-200 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
                <div className="min-h-[34px] flex flex-wrap items-center gap-2 text-xs">
                  {tray.length === 0 ? (
                    <span className="text-slate-400">
                      Cook dishes below to place them on the tray...
                    </span>
                  ) : (
                    tray.map((dishId, idx) => {
                      const dish = dishLookup.get(dishId);
                      return (
                        <span
                          key={`${dishId}-${idx}`}
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold ${dish?.accentBg} ${dish?.accentBorder} ${dish?.accentText}`}
                        >
                          {dish?.shortName}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Cooking Prep Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {FESTIVAL_DISHES.map((dish) => (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => handlePrepDish(dish.id)}
                    className={`min-h-[52px] p-2.5 rounded-xl border text-left active:scale-95 transition ${dish.accentBg} ${dish.accentBorder} hover:brightness-110`}
                  >
                    <div className={`font-display font-bold text-xs ${dish.accentText}`}>
                      {dish.shortName}
                    </div>
                    <div className="text-[10px] text-slate-300 font-mono tabular-nums">
                      Cook · ${dish.price}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'SUMMARY' && (
            <div className="space-y-4">
              <div className="text-center space-y-1.5 pt-1">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
                <h4 className="font-display text-xl font-bold text-white">
                  Neighborhood Festival Finale!
                </h4>
                <p className="text-xs text-slate-400">
                  Purnima &amp; Umesh brought the whole street together!
                  {summaryResult.isGrandDay ? ' Grand Festival 2x Bonus applied!' : ''}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-800/85 border border-white/10 divide-y divide-white/10 text-xs sm:text-sm font-mono tabular-nums">
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="font-sans text-slate-300">Community Dance Score</span>
                  <span className="font-bold text-rose-300">{summaryResult.danceScore}</span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="font-sans text-slate-300">
                    Food Stall ({summaryResult.neighborsServed} served)
                  </span>
                  <span className="font-bold text-emerald-300">
                    +${summaryResult.stallRevenue}
                  </span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="font-sans font-semibold text-white">Total Rewards</span>
                  <span className="font-bold text-amber-300">
                    +${summaryResult.totalCoins} · +{summaryResult.totalXp} XP
                  </span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between">
                  <span className="font-sans text-slate-300">Community Joy &amp; Fans</span>
                  <span className="font-bold text-sky-300 inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-400" />
                      +{summaryResult.happinessGain}%
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      +{summaryResult.followersGain} Fans
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.playCoin();
                    onFinish(summaryResult);
                  }}
                  className="flex-1 py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center gap-2 min-h-[48px] active:scale-98 transition"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Collect &amp; Celebrate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setPhase('LOBBY');
                  }}
                  className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 min-h-[48px] active:scale-98 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
