import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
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
  FESTIVAL_NEIGHBOR_PERSONAS,
  FestivalDishId,
  FestivalNeighborPersona,
  FestivalResultPayload,
  getFestivalGrade,
  getFestivalSchedule,
  getScheduledBeatLane,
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
  persona: FestivalNeighborPersona;
  items: FestivalDishId[];
  includesFavorite: boolean;
  patiencePct: number; // 100 -> 0
}

interface FestivalMiniGameProps {
  gameState: GameState;
  onFinish: (result: FestivalResultPayload) => void;
  onClose: () => void;
}

const DANCE_DURATION_SEC = 24;
const FINALE_START_SEC = 17; // final 7 seconds trigger Taan Finale
const STALL_DURATION_SEC = 30;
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

const DishIllustration: React.FC<{ dishId: FestivalDishId; sizeClass?: string }> = ({
  dishId,
  sizeClass = 'w-9 h-9',
}) => {
  switch (dishId) {
    case 'momo':
      return (
        <svg viewBox="0 0 48 48" className={`${sizeClass} shrink-0`} aria-hidden="true">
          <ellipse cx="24" cy="34" rx="17" ry="6" fill="#92400e" />
          <ellipse cx="24" cy="31" rx="16" ry="5" fill="#d97706" />
          <circle cx="17" cy="27" r="5" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="29" cy="27" r="5" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
          <circle cx="23" cy="23" r="5.2" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.2" />
          <path d="M15 24 Q17 21 19 24 M27 24 Q29 21 31 24 M21 20 Q23 17 25 20" stroke="#b45309" strokeWidth="1.3" fill="none" />
          <circle cx="35" cy="31" r="3.4" fill="#dc2626" />
          <path d="M18 14 Q16 10 19 7 M25 13 Q23 9 26 6" stroke="#fde68a" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      );
    case 'selroti':
      return (
        <svg viewBox="0 0 48 48" className={`${sizeClass} shrink-0`} aria-hidden="true">
          <ellipse cx="24" cy="36" rx="17" ry="5" fill="#15803d" />
          <circle cx="20" cy="27" r="9.5" fill="none" stroke="#d97706" strokeWidth="4.5" />
          <circle cx="20" cy="27" r="9.5" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="29" cy="23" r="8.5" fill="none" stroke="#b45309" strokeWidth="4.2" />
          <circle cx="29" cy="23" r="8.5" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
        </svg>
      );
    case 'chiya':
      return (
        <svg viewBox="0 0 48 48" className={`${sizeClass} shrink-0`} aria-hidden="true">
          <path d="M15 21 L18 37 Q24 40 30 37 L33 21 Z" fill="#b45309" stroke="#f59e0b" strokeWidth="1.3" />
          <ellipse cx="24" cy="21" rx="9" ry="3.2" fill="#d97706" />
          <ellipse cx="24" cy="21" rx="7.2" ry="2.2" fill="#fde68a" />
          <path d="M20 15 Q18 11 21 8 M26 14 Q24 10 27 7" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.75" />
        </svg>
      );
    case 'chatpate':
      return (
        <svg viewBox="0 0 48 48" className={`${sizeClass} shrink-0`} aria-hidden="true">
          <path d="M13 22 L24 40 L35 22 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.3" />
          <ellipse cx="24" cy="21" rx="11.5" ry="4.8" fill="#facc15" />
          <circle cx="20" cy="20" r="2" fill="#ef4444" />
          <circle cx="26" cy="19" r="2" fill="#22c55e" />
          <circle cx="29" cy="22" r="1.8" fill="#b45309" />
          <path d="M30 16 A4 4 0 0 1 36 20 Z" fill="#84cc16" />
        </svg>
      );
    case 'jeriswari':
      return (
        <svg viewBox="0 0 48 48" className={`${sizeClass} shrink-0`} aria-hidden="true">
          <ellipse cx="24" cy="35" rx="16" ry="5" fill="#0f766e" />
          <ellipse cx="18" cy="29" rx="7.5" ry="4.5" fill="#fef08a" stroke="#eab308" strokeWidth="1.2" />
          <path
            d="M29 24 C34 24 34 30 29 30 C25 30 25 25 29 25 C31.5 25 31.5 28.5 29 28.5"
            fill="none"
            stroke="#f97316"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M23 19 C28 19 28 24 23 24 C19.5 24 19.5 20 23 20"
            fill="none"
            stroke="#fb923c"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};

const FestivalStageScene: React.FC<{
  dancePose: DanceLaneId | null;
  isFinale: boolean;
  streak: number;
}> = ({ dancePose, isFinale, streak }) => {
  const purnimaTransform =
    dancePose === 'left'
      ? 'translate(-7px, 0) rotate(-6deg)'
      : dancePose === 'right'
        ? 'translate(7px, 0) rotate(6deg)'
        : dancePose === 'twirl'
          ? 'translate(0, -5px) scale(1.06)'
          : dancePose === 'clap'
            ? 'translate(0, -3px)'
            : 'translate(0, 0)';

  const umeshTransform =
    dancePose === 'left'
      ? 'translate(-5px, 0) rotate(-3deg)'
      : dancePose === 'right'
        ? 'translate(5px, 0) rotate(3deg)'
        : dancePose === 'twirl'
          ? 'translate(0, -4px) scale(1.04)'
          : dancePose === 'clap'
            ? 'translate(0, -2px)'
            : 'translate(0, 0)';

  return (
    <svg viewBox="0 0 360 112" className="w-full h-24 sm:h-28 select-none" aria-hidden="true">
      <defs>
        <linearGradient id="stageBackdrop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isFinale ? '#451a03' : '#1e1b4b'} />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="360" height="112" rx="14" fill="url(#stageBackdrop)" />
      {/* Wooden Pavilion Pillars */}
      <rect x="14" y="8" width="8" height="96" fill="#78350f" />
      <rect x="338" y="8" width="8" height="96" fill="#78350f" />
      {/* Crimson Stage Carpet */}
      <rect x="26" y="86" width="308" height="20" rx="4" fill="#991b1b" />
      <rect x="26" y="86" width="308" height="3" fill="#f59e0b" />

      {/* Hanging Marigold Toran Garlands */}
      <path d="M22 14 Q95 36 180 16 Q265 36 338 14" stroke="#15803d" strokeWidth="2.5" fill="none" />
      {[42, 68, 96, 126, 154, 180, 206, 234, 264, 292, 318].map((gx, i) => (
        <circle
          key={gx}
          cx={gx}
          cy={18 + Math.sin(i * 0.9) * 8}
          r={i % 2 === 0 ? 5.2 : 4.4}
          fill={i % 2 === 0 ? '#f97316' : '#facc15'}
        />
      ))}

      {/* Corner Glowing Diyo Lamps */}
      <ellipse cx="42" cy="84" rx="8" ry="3" fill="#92400e" />
      <path d="M42 73 Q46 79 42 83 Q38 79 42 73 Z" fill="#fde047" />
      <ellipse cx="318" cy="84" rx="8" ry="3" fill="#92400e" />
      <path d="M318 73 Q322 79 318 83 Q314 79 318 73 Z" fill="#fde047" />

      {/* Audience Silhouettes */}
      {[64, 88, 272, 296].map((cx) => (
        <g key={cx} opacity="0.48">
          <circle cx={cx} cy="72" r="5" fill="#cbd5e1" />
          <path d={`M${cx - 8} 86 Q${cx} 76 ${cx + 8} 86 Z`} fill="#64748b" />
        </g>
      ))}

      {/* Purnima (Crimson Gunyo Cholo Sari + Gold Trim) */}
      <g style={{ transform: purnimaTransform, transformOrigin: '148px 82px', transition: 'transform 130ms ease-out' }}>
        {/* Swirling Sari Skirt */}
        <path
          d={dancePose === 'twirl' ? 'M132 84 L141 53 L155 53 L168 84 Z' : 'M137 84 L142 53 L154 53 L160 84 Z'}
          fill="#e11d48"
          stroke="#fbbf24"
          strokeWidth="1.4"
        />
        {/* Blouse */}
        <rect x="142" y="42" width="12" height="12" rx="3" fill="#be123c" />
        {/* Expressive Dancing Arms */}
        <path
          d={
            dancePose === 'clap'
              ? 'M142 46 Q137 42 145 43 M154 46 Q159 42 151 43'
              : dancePose === 'twirl'
                ? 'M142 46 L128 38 M154 46 L168 38'
                : 'M142 46 L131 53 M154 46 L165 40'
          }
          stroke="#fde68a"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* Head + Hair Bun + Tikka */}
        <circle cx="148" cy="34" r="8.5" fill="#fde68a" />
        <path d="M140 34 Q141 24 148 24 Q156 24 156 34 Q152 29 144 29 Z" fill="#1e293b" />
        <circle cx="148" cy="31" r="1.2" fill="#dc2626" />
        <text x="148" y="99" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fda4af">
          Purnima
        </text>
      </g>

      {/* Umesh (Dhaka Topi + Blue Kurta + Madal Drum) */}
      <g style={{ transform: umeshTransform, transformOrigin: '212px 82px', transition: 'transform 130ms ease-out' }}>
        {/* Pants & Kurta */}
        <rect x="206" y="64" width="5" height="20" rx="2" fill="#334155" />
        <rect x="213" y="64" width="5" height="20" rx="2" fill="#334155" />
        <rect x="204" y="42" width="16" height="24" rx="4" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
        {/* Head + Dhaka Topi */}
        <circle cx="212" cy="33" r="8" fill="#fde68a" />
        <path d="M204 28 L206 21 L218 22 L220 28 Z" fill="#b91c1c" stroke="#facc15" strokeWidth="1" />
        {/* Traditional Nepali Madal Drum strapped at waist */}
        <g transform={dancePose ? 'translate(212 56) rotate(-8)' : 'translate(212 56) rotate(4)'}>
          <ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#78350f" stroke="#f59e0b" strokeWidth="1" />
          <ellipse cx="-10" cy="0" rx="2" ry="4.2" fill="#fef3c7" />
          <ellipse cx="10" cy="0" rx="2" ry="4.2" fill="#fef3c7" />
        </g>
        {/* Hands tapping Madal */}
        <path d="M204 47 L203 55 M220 47 L221 55" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
        <text x="212" y="99" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#7dd3fc">
          Umesh
        </text>
      </g>

      {/* Streak / Finale Callout */}
      {(isFinale || streak >= 4) && (
        <text x="180" y="29" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fde047">
          {isFinale ? 'TAAN FINALE · 1.25x SCORE!' : `${streak}x MADAL FLOW`}
        </text>
      )}
    </svg>
  );
};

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
  const [isDanceFinale, setIsDanceFinale] = useState(false);
  const [danceScore, setDanceScore] = useState(0);
  const [danceStreak, setDanceStreak] = useState(0);
  const [danceMaxStreak, setDanceMaxStreak] = useState(0);
  const [perfectHits, setPerfectHits] = useState(0);
  const [goodHits, setGoodHits] = useState(0);
  const [missedNotes, setMissedNotes] = useState(0);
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
  const isFinaleRef = useRef(false);
  const poseTimerRef = useRef<number | null>(null);

  // Food Stall state
  const [stallTimeLeft, setStallTimeLeft] = useState(STALL_DURATION_SEC);
  const [stallRevenue, setStallRevenue] = useState(0);
  const [neighborsServed, setNeighborsServed] = useState(0);
  const [favoriteBonuses, setFavoriteBonuses] = useState(0);
  const [stallCombo, setStallCombo] = useState(0);
  const [tray, setTray] = useState<FestivalDishId[]>([]);
  const [orders, setOrders] = useState<StallOrder[]>([]);
  const [stallFlash, setStallFlash] = useState<string | null>(null);
  const nextOrderIdRef = useRef(1);

  const createRandomOrder = useCallback((): StallOrder => {
    const id = nextOrderIdRef.current++;
    const persona =
      FESTIVAL_NEIGHBOR_PERSONAS[
        (id + Math.floor(Math.random() * 4)) % FESTIVAL_NEIGHBOR_PERSONAS.length
      ];
    const dishIds = FESTIVAL_DISHES.map((d) => d.id);
    const wantsFavorite = Math.random() < 0.65;
    const first = wantsFavorite
      ? persona.favoriteDish
      : dishIds[Math.floor(Math.random() * dishIds.length)];
    const wantsTwo = Math.random() < 0.6;
    const items: FestivalDishId[] = wantsTwo
      ? [first, dishIds[Math.floor(Math.random() * dishIds.length)]]
      : [first];
    return {
      id,
      persona,
      items,
      includesFavorite: items.includes(persona.favoriteDish),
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
    isFinaleRef.current = false;
    setDanceNotes([]);
    setDanceScore(0);
    setDanceStreak(0);
    setDanceMaxStreak(0);
    setPerfectHits(0);
    setGoodHits(0);
    setMissedNotes(0);
    setIsDanceFinale(false);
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
        setPerfectHits(0);
        setGoodHits(0);
        setMissedNotes(0);
      }
      setStallTimeLeft(STALL_DURATION_SEC);
      setStallRevenue(0);
      setNeighborsServed(0);
      setFavoriteBonuses(0);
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

    if (isPerfect) {
      setPerfectHits((c) => c + 1);
    } else {
      setGoodHits((c) => c + 1);
    }

    const comboMult = nextStreak >= 10 ? 1.5 : nextStreak >= 5 ? 1.25 : 1;
    const finaleMult = isFinaleRef.current ? 1.25 : 1;
    const rawPts = (isPerfect ? 100 : 65) + Math.min(80, nextStreak * 6);
    const pts = Math.round(rawPts * comboMult * finaleMult);

    danceScoreRef.current += pts;
    setDanceScore(danceScoreRef.current);
    setDanceStreak(nextStreak);
    setDanceBanner({
      text: isPerfect ? `${lane.stepName}! +${pts}` : `Nice Step! +${pts}`,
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
    let beatIdx = 0;
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.06, Math.max(0.005, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      const elapsedSec = (now - startMs) / 1000;
      const remaining = Math.max(0, Math.ceil(DANCE_DURATION_SEC - elapsedSec));
      setDanceTimeLeft(remaining);

      const inFinale = elapsedSec >= FINALE_START_SEC;
      if (inFinale !== isFinaleRef.current) {
        isFinaleRef.current = inFinale;
        setIsDanceFinale(inFinale);
      }

      if (elapsedSec >= DANCE_DURATION_SEC) {
        sound.playSuccess();
        setPhase(playMode === 'full' ? 'TRANSITION' : 'SUMMARY');
        return;
      }

      const spawnInterval = inFinale ? 440 : 560;
      const fallSpeed = inFinale ? 55 : 46;

      if (elapsedSec < DANCE_DURATION_SEC - 1.6 && now - lastSpawnMs >= spawnInterval) {
        lastSpawnMs = now;
        const laneIdx = getScheduledBeatLane(beatIdx++, inFinale);
        notesRef.current.push({
          id: nextNoteIdRef.current++,
          laneIdx,
          yPct: -4,
          hit: false,
        });
      }

      let missedCountThisFrame = 0;
      const nextList: FallingBeatNote[] = [];
      for (let i = 0; i < notesRef.current.length; i++) {
        const n = notesRef.current[i];
        if (n.hit) continue;
        n.yPct += dt * fallSpeed;
        if (n.yPct > 100) {
          missedCountThisFrame += 1;
          continue;
        }
        nextList.push(n);
      }
      notesRef.current = nextList;
      if (missedCountThisFrame > 0) {
        setMissedNotes((m) => m + missedCountThisFrame);
        if (danceStreakRef.current > 0) {
          danceStreakRef.current = 0;
          setDanceStreak(0);
        }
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
          const nextPatience = order.patiencePct - dt * 6.8;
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

  const handleRemoveTrayItem = (indexToRemove: number) => {
    sound.playTap();
    setTray((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleServeOrder = (order: StallOrder) => {
    if (!hasRequiredDishes(tray, order.items)) {
      sound.playTap();
      setStallFlash('Prep the matching dishes on Purnima’s serving tray first!');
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
    const favTip = order.includesFavorite ? 4 : 0;
    const earned = basePrice + speedTip + comboTip + favTip;

    setTray((prev) => consumeDishesFromTray(prev, order.items));
    setStallRevenue((r) => r + earned);
    setNeighborsServed((c) => c + 1);
    if (order.includesFavorite) setFavoriteBonuses((f) => f + 1);
    setStallCombo(nextCombo);
    setStallFlash(
      `Served ${order.persona.name}! +$${earned}${order.includesFavorite ? ' (Favorite +$4!)' : ''}`
    );
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? createRandomOrder() : o))
    );
  };

  const gradeInfo = useMemo(
    () => getFestivalGrade(danceScore, neighborsServed, stallRevenue),
    [danceScore, neighborsServed, stallRevenue]
  );

  // Final calculated rewards
  const summaryResult = useMemo<FestivalResultPayload>(() => {
    const danceCoins = Math.round(danceScore / 20);
    const baseTotal = 25 + danceCoins + stallRevenue;
    const totalCoins = Math.round(baseTotal * schedule.rewardMultiplier);
    const totalXp = Math.round(
      (25 + Math.round(danceScore / 42) + neighborsServed * 8) *
        schedule.rewardMultiplier
    );
    const happinessGain = Math.min(
      26,
      8 + Math.round(danceScore / 230) + neighborsServed * 2
    );
    const followersGain = Math.round(
      (14 + Math.round(danceScore / 60) + neighborsServed * 4) *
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
      gradeTitle: gradeInfo.title,
    };
  }, [
    danceScore,
    stallRevenue,
    neighborsServed,
    schedule.rewardMultiplier,
    schedule.isGrandFestivalDay,
    schedule.weekNumber,
    gradeInfo.title,
  ]);

  const dishLookup = useMemo(() => {
    return new Map(FESTIVAL_DISHES.map((d) => [d.id, d]));
  }, []);

  const danceAccuracyPct = useMemo(() => {
    const totalAttempts = perfectHits + goodHits + missedNotes;
    if (totalAttempts === 0) return 100;
    return Math.round(((perfectHits + goodHits) / totalAttempts) * 100);
  }, [perfectHits, goodHits, missedNotes]);

  const madalComboLabel = danceStreak >= 10 ? '1.5x' : danceStreak >= 5 ? '1.25x' : '1x';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-4">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 bg-gradient-to-r from-amber-600/35 via-rose-600/30 to-slate-900 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-300 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span>Week {schedule.weekNumber} Neighborhood Mela</span>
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
              <div className="rounded-2xl bg-slate-800/80 border border-white/10 overflow-hidden">
                <div className="p-3 pb-0">
                  <FestivalStageScene dancePose={null} isFinale={false} streak={0} />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm sm:text-base text-amber-300">
                      Purnima &amp; Umesh Courtyard Pavilion
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-300">
                      Day {gameState.day} ({schedule.dayOfWeek}/7)
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Perform choreographed Nepali folk steps to Umesh’s madal drum, then open your courtyard food stall serving Steamed Momos, Crispy Sel Roti, Masala Chiya, Chatpate, and Jeri Swari.
                  </p>
                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 font-mono tabular-nums">
                    <span>Best Dance: {festStats?.bestDanceScore ?? 0}</span>
                    <span aria-hidden="true">·</span>
                    <span>Neighbors Fed: {festStats?.totalNeighborsServed ?? 0}</span>
                    <span aria-hidden="true">·</span>
                    <span>Best Stall: ${festStats?.bestStallScore ?? 0}</span>
                    <span aria-hidden="true">·</span>
                    <span>Events: {festStats?.eventsPlayed ?? 0}</span>
                  </div>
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
                    <span>Community Folk Dance</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Jhyaure &amp; Dohori choreography with a fast Taan Finale wave. Build 1.5x Madal combos!
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => startStallRound('stall_only', false)}
                  className="p-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-800 border border-white/15 text-left space-y-1.5 transition active:scale-98 min-h-[48px]"
                >
                  <div className="flex items-center gap-2 text-emerald-300 font-display font-bold text-sm">
                    <Utensils className="w-4 h-4 shrink-0" />
                    <span>5-Dish Courtyard Stall</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Prep Momos, Sel Roti, Chiya, Chatpate &amp; Jeri Swari. Hit neighbor favorites for +$4 tips!
                  </p>
                </button>
              </div>
            </>
          )}

          {phase === 'DANCE' && (
            <div className="space-y-3">
              {/* Top Score Strip */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-white/10 text-xs font-mono tabular-nums">
                <span className={isDanceFinale ? 'text-rose-300 font-extrabold' : 'text-amber-300 font-bold'}>
                  {isDanceFinale ? `Taan Finale: ${danceTimeLeft}s` : `Time: ${danceTimeLeft}s`}
                </span>
                <span className="text-white font-bold">Score: {danceScore}</span>
                <span className="text-emerald-300 font-bold">
                  Streak: {danceStreak}x ({madalComboLabel})
                </span>
              </div>

              {/* Illustrated Stage Scene */}
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-950">
                <FestivalStageScene
                  dancePose={dancePose}
                  isFinale={isDanceFinale}
                  streak={danceStreak}
                />
                {danceBanner && (
                  <div
                    className={`absolute top-2.5 right-3 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/15 ${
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
                  className={`pointer-events-none absolute inset-x-0 h-8 border-y-2 transition-colors ${
                    isDanceFinale
                      ? 'bg-rose-500/20 border-amber-300'
                      : 'bg-amber-400/15 border-amber-300/70'
                  }`}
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
                          style={{ top: `calc(${n.yPct}% - 13px)` }}
                          className={`absolute left-1/2 -translate-x-1/2 w-12 sm:w-14 h-6 rounded-lg ${lane.barColor} shadow-md border border-white/60 flex items-center justify-center text-[10px] font-extrabold text-slate-950`}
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
                    className={`min-h-[54px] py-2 px-1 rounded-xl border-2 font-display font-bold text-xs sm:text-sm flex flex-col items-center justify-center active:scale-95 transition touch-manipulation ${lane.btnColor}`}
                  >
                    <span>{lane.label}</span>
                    <span className="text-[10px] opacity-80 hidden sm:inline">
                      {lane.stepName} [{lane.keyHint}]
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
                  Courtyard Folk Dance Complete!
                </h4>
                <p className="text-sm text-slate-300 font-mono tabular-nums">
                  Score: {danceScore} · Accuracy: {danceAccuracyPct}% · Best Streak: {danceMaxStreak}x
                </p>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  The crowd cheered every madal turn! Now step behind your festival stall counter with Umesh to cook 5 Nepali treats for hungry neighbors.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startStallRound('full', true)}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-display font-extrabold text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 active:scale-98 transition min-h-[48px]"
              >
                <Utensils className="w-5 h-5" />
                <span>Open 5-Dish Family Food Stall!</span>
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
                  Served: {neighborsServed} · {stallCombo}x Combo
                </span>
              </div>

              {stallFlash && (
                <div className="text-xs font-semibold text-center text-amber-200">
                  {stallFlash}
                </div>
              )}

              {/* Active Neighbor Orders */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <Users className="w-3.5 h-3.5 text-sky-300" />
                    <span>Neighbor Queue (Tap ready order to serve)</span>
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
                        className={`p-3 rounded-2xl border text-left transition active:scale-98 flex flex-col justify-between gap-2 min-h-[118px] ${
                          ready
                            ? 'bg-emerald-500/20 border-emerald-400 shadow-lg'
                            : 'bg-slate-800/80 border-white/15 hover:bg-slate-800'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-display font-bold text-xs text-white truncate">
                              {order.persona.name} · {order.persona.role}
                            </span>
                            <span
                              className={`text-[10px] font-bold shrink-0 ${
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
                          <div className="text-[10px] text-slate-400 line-clamp-1 italic">
                            “{order.persona.greeting}”
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {order.items.map((dishId, i) => {
                            const dish = dishLookup.get(dishId);
                            const isFav = dishId === order.persona.favoriteDish;
                            return (
                              <div
                                key={`${order.id}-${i}`}
                                className="flex items-center gap-1 bg-slate-950/60 px-1.5 py-0.5 rounded-lg border border-white/10"
                              >
                                <DishIllustration dishId={dishId} sizeClass="w-5 h-5" />
                                <span className={`text-[11px] font-semibold ${dish?.accentText ?? 'text-slate-200'}`}>
                                  {dish?.shortName ?? dishId}
                                  {isFav ? ' ★' : ''}
                                </span>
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

              {/* Purnima's Counter Tray (Tap dish to remove individually) */}
              <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Purnima’s Serving Tray ({tray.length}/4 · tap item to remove)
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
                      <span>Clear All</span>
                    </button>
                  )}
                </div>
                <div className="min-h-[38px] flex flex-wrap items-center gap-2 text-xs">
                  {tray.length === 0 ? (
                    <span className="text-slate-400">
                      Tap dishes below to plate fresh food onto the serving tray...
                    </span>
                  ) : (
                    tray.map((dishId, idx) => {
                      const dish = dishLookup.get(dishId);
                      return (
                        <button
                          key={`${dishId}-${idx}`}
                          type="button"
                          onClick={() => handleRemoveTrayItem(idx)}
                          title="Tap to remove from tray"
                          className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition ${dish?.accentBg} ${dish?.accentBorder} ${dish?.accentText}`}
                        >
                          <DishIllustration dishId={dishId} sizeClass="w-4 h-4" />
                          <span>{dish?.shortName}</span>
                          <X className="w-3 h-3 opacity-70" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* 5-Dish Cooking Counter */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FESTIVAL_DISHES.map((dish) => (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => handlePrepDish(dish.id)}
                    className={`min-h-[60px] p-2.5 rounded-xl border text-left active:scale-95 transition flex items-center gap-2.5 ${dish.accentBg} ${dish.accentBorder} hover:brightness-110`}
                  >
                    <DishIllustration dishId={dish.id} sizeClass="w-9 h-9" />
                    <div className="min-w-0">
                      <div className={`font-display font-bold text-xs truncate ${dish.accentText}`}>
                        {dish.shortName}
                      </div>
                      <div className="text-[10px] text-slate-300 font-mono tabular-nums truncate">
                        {dish.prepAction} · ${dish.price}
                      </div>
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
                <div className={`text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1 ${gradeInfo.accentText}`}>
                  <Award className="w-3.5 h-3.5" />
                  <span>{gradeInfo.title}</span>
                </div>
                <h4 className="font-display text-xl font-bold text-white">
                  Neighborhood Festival Finale!
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  {gradeInfo.summaryNote}
                  {summaryResult.isGrandDay ? ' Grand Festival 2x Bonus applied!' : ''}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-800/85 border border-white/10 divide-y divide-white/10 text-xs sm:text-sm font-mono tabular-nums">
                <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-300">
                    Folk Dance ({perfectHits} Perfect · {danceAccuracyPct}%)
                  </span>
                  <span className="font-bold text-rose-300">{summaryResult.danceScore} pts</span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-300">
                    Food Stall ({summaryResult.neighborsServed} served · {favoriteBonuses}★ favs)
                  </span>
                  <span className="font-bold text-emerald-300">
                    +${summaryResult.stallRevenue}
                  </span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-sans font-semibold text-white">Total Rewards</span>
                  <span className="font-bold text-amber-300">
                    +${summaryResult.totalCoins} · +{summaryResult.totalXp} XP
                  </span>
                </div>
                <div className="px-4 py-2.5 flex items-center justify-between gap-2">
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
