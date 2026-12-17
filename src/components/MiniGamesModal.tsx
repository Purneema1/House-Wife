import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Droplets,
  Flame,
  Heart,
  Moon,
  Sparkles,
  Tv,
  Utensils,
  Video,
  X,
} from 'lucide-react';
import {
  DAILY_TASKS,
  generateOfficeQuestionsForLevel,
  getUmeshCareerInfo,
} from '../game/catalog';
import { FestivalResultPayload } from '../game/festival';
import { sound } from '../game/sound';
import { GameState, MiniGameId } from '../game/types';
import { FestivalMiniGame } from './FestivalMiniGame';

interface MiniGamesModalProps {
  miniGameId: MiniGameId;
  gameState: GameState;
  onScrubTap?: () => void;
  onStepProgress?: (completedSteps: number) => void;
  onBrushPhaseChange?: (phase: 'paste' | 'scrub', pasteRatio: number) => void;
  onComplete: (
    id: MiniGameId,
    bonusCoins?: number,
    bonusFollowers?: number,
    bonusLikes?: number,
    festivalResult?: FestivalResultPayload
  ) => void;
  onClose: () => void;
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  miniGameId,
  gameState,
  onScrubTap,
  onStepProgress,
  onBrushPhaseChange,
  onComplete,
  onClose,
}) => {
  const taskDef = useMemo(
    () => DAILY_TASKS.find((t) => t.id === miniGameId),
    [miniGameId]
  );

  // Shared interactive progress state tailored per mini-game
  const [progress, setProgress] = useState(0);
  const [brushPhase, setBrushPhase] = useState<'paste' | 'scrub'>('paste');
  const [pasteProgress, setPasteProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [spots, setSpots] = useState<boolean[]>([true, true, true, true, true, true]);
  const [cookPhase, setCookPhase] = useState<'prep' | 'heat' | 'done'>('prep');
  const [heatPos, setHeatPos] = useState(15);
  const [heatDir, setHeatDir] = useState(1);
  const [officePromptIdx, setOfficePromptIdx] = useState(0);
  const [officeCorrectCount, setOfficeCorrectCount] = useState(0);
  const [officeFeedback, setOfficeFeedback] = useState<{
    selected: string;
    isCorrect: boolean;
    ans: string;
  } | null>(null);
  const [tiktokBeats, setTiktokBeats] = useState(0);
  const [tiktokBeatPos, setTiktokBeatPos] = useState(20);
  const [washSpinTaps, setWashSpinTaps] = useState(0);
  const [doneBanner, setDoneBanner] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  const handleSafeClose = useCallback(() => {
    clearPendingTimers();
    onClose();
  }, [clearPendingTimers, onClose]);

  useEffect(() => {
    if (miniGameId === 'brush_teeth') {
      onBrushPhaseChange?.(brushPhase, pasteProgress / 100);
    }
  }, [miniGameId, brushPhase, pasteProgress, onBrushPhaseChange]);

  const hasWasher = gameState.ownedItems.includes('washing_machine');
  const hasVacuum = gameState.ownedItems.includes('vacuum_cleaner');
  const hasFridge = gameState.ownedItems.includes('refrigerator');
  const hasSmartphone = gameState.ownedItems.includes('smartphone');
  const hasRingLight = gameState.ownedItems.includes('ring_light');

  // Animate heat slider or TikTok rhythm bar smoothly
  useEffect(() => {
    if (
      miniGameId !== 'cook_breakfast' &&
      miniGameId !== 'prepare_lunch' &&
      miniGameId !== 'cook_dinner' &&
      miniGameId !== 'tiktok_video'
    ) {
      return;
    }
    const id = window.setInterval(() => {
      if (miniGameId === 'tiktok_video') {
        setTiktokBeatPos((p) => (p >= 92 ? 8 : p + 4.5));
      } else if (cookPhase === 'heat') {
        setHeatPos((p) => {
          const next = p + heatDir * 4.2;
          if (next >= 94) {
            setHeatDir(-1);
            return 94;
          }
          if (next <= 6) {
            setHeatDir(1);
            return 6;
          }
          return next;
        });
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [miniGameId, cookPhase, heatDir]);

  useEffect(() => {
    if (miniGameId !== 'watch_tv') {
      sound.stopTvChannelAudio();
      return;
    }
    sound.startTvChannelAudio(Math.min(2, stepIndex));
    return () => {
      sound.stopTvChannelAudio();
    };
  }, [miniGameId, stepIndex]);

  const finishGame = (bonusCoins = 0, followers = 0, likes = 0) => {
    if (doneBanner) return;
    setDoneBanner(true);
    sound.playSuccess();
    scheduleTimeout(() => {
      onComplete(miniGameId, bonusCoins, followers, likes);
    }, 650);
  };

  // Missing groceries check for cooking
  const missingGroceries = useMemo(() => {
    if (!taskDef?.requiresGrocery) return [];
    return taskDef.requiresGrocery.filter((g) => (gameState.groceries[g] ?? 0) <= 0);
  }, [taskDef, gameState.groceries]);

  const officeLevel = Math.max(1, gameState.umesh.officeLevel ?? 1);
  const officeCareer = useMemo(() => getUmeshCareerInfo(officeLevel), [officeLevel]);
  const officePrompts = useMemo(
    () => (miniGameId === 'umesh_office' ? generateOfficeQuestionsForLevel(officeLevel) : []),
    // Lock generated question set for this shift session
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [miniGameId]
  );

  if (miniGameId === 'festival') {
    return (
      <FestivalMiniGame
        gameState={gameState}
        onFinish={(result) =>
          onComplete(
            'festival',
            result.totalCoins,
            result.followersGain,
            result.likesGain,
            result
          )
        }
        onClose={onClose}
      />
    );
  }

  const renderContent = () => {
    if (missingGroceries.length > 0) {
      return (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Utensils className="w-8 h-8" />
          </div>
          <h4 className="font-display text-xl font-bold text-slate-900">
            Out of Groceries!
          </h4>
          <p className="text-sm text-slate-600 max-w-xs mx-auto">
            You need <span className="font-semibold text-slate-900">{missingGroceries.join(', ')}</span> in
            your kitchen pantry. Visit the Shopping Mall to restock groceries!
          </p>
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm active:scale-95 transition"
          >
            Got It
          </button>
        </div>
      );
    }

    // 1. BRUSH TEETH / WASH FACE
    if (miniGameId === 'brush_teeth' || miniGameId === 'wash_face') {
      const label = miniGameId === 'brush_teeth' ? 'Scrub Sparkly Clean!' : 'Splash Fresh Face Wash!';
      return (
        <div className="space-y-5 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-inner">
            <Droplets className="w-10 h-10" />
          </div>
          <p className="text-sm text-slate-600">
            Tap rapidly to {miniGameId === 'brush_teeth' ? 'brush away morning plaque' : 'rinse refreshing foam'}!
          </p>
          <div className="w-full h-5 bg-slate-200 rounded-full overflow-hidden p-1">
            <div
              className="h-full bg-sky-500 rounded-full transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <button
            onClick={() => {
              sound.playSplash();
              const next = Math.min(100, progress + 25);
              setProgress(next);
              if (next >= 100) finishGame(0);
            }}
            className="w-full py-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-lg shadow-lg active:scale-95 transition"
          >
            {label} ({progress}%)
          </button>
        </div>
      );
    }

    // 2. COOKING (BREAKFAST / LUNCH / DINNER)
    if (
      miniGameId === 'cook_breakfast' ||
      miniGameId === 'prepare_lunch' ||
      miniGameId === 'cook_dinner'
    ) {
      const ingredients =
        miniGameId === 'cook_breakfast'
          ? ['Crack Eggs', 'Toast Bread', 'Brew Chai Tea']
          : miniGameId === 'prepare_lunch'
            ? ['Chop Veggies', 'Steam Basmati Rice', 'Simmer Dal Curry']
            : ['Sauté Spices', 'Roll Fresh Rotis', 'Plating Special Dish'];

      return (
        <div className="space-y-5">
          {cookPhase === 'prep' ? (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Step {stepIndex + 1} of {ingredients.length}</span>
                {hasFridge && <span className="text-emerald-600">Fridge Fresh Bonus +$8</span>}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ingredients.map((ing, i) => {
                  const done = i < stepIndex;
                  const active = i === stepIndex;
                  return (
                    <button
                      key={ing}
                      disabled={!active}
                      onClick={() => {
                        sound.playSizzle();
                        if (stepIndex + 1 >= ingredients.length) {
                          setCookPhase('heat');
                        } else {
                          setStepIndex((s) => s + 1);
                        }
                      }}
                      className={`p-3 rounded-2xl border-2 text-center text-xs font-bold transition min-h-[76px] flex flex-col items-center justify-center gap-1 ${
                        done
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                          : active
                            ? 'bg-orange-500 border-orange-600 text-white shadow-md active:scale-95'
                            : 'bg-slate-100 border-slate-200 text-slate-400'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <Flame className="w-5 h-5" />}
                      <span>{ing}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-4 text-center">
              <p className="text-sm font-medium text-slate-700">
                Tap <strong>Serve Now!</strong> when the flame pointer enters the green sweet spot!
              </p>
              <div className="relative h-8 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                <div className="absolute inset-y-0 left-[38%] right-[38%] bg-emerald-400/75" />
                <div
                  className="absolute top-1 bottom-1 w-3 rounded-full bg-slate-900 shadow"
                  style={{ left: `calc(${heatPos}% - 6px)` }}
                />
              </div>
              <button
                onClick={() => {
                  const perfect = heatPos >= 36 && heatPos <= 64;
                  const bonus = (perfect ? 10 : 3) + (hasFridge ? 8 : 0);
                  finishGame(bonus);
                }}
                className="w-full py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-lg shadow-lg active:scale-95 transition"
              >
                Serve Hot Meal!
              </button>
            </div>
          )}
        </div>
      );
    }

    // 3. PACK TIFFIN
    if (miniGameId === 'pack_tiffin') {
      const tiers = ['Bottom Tier: Rice', 'Middle Tier: Curry', 'Top Tier: Rotis & Sweet'];
      return (
        <div className="space-y-4 text-center">
          <p className="text-sm text-slate-600">
            Pack each warm compartment into Umesh’s steel tiffin box before 9:00 AM!
          </p>
          <div className="space-y-2">
            {tiers.map((t, idx) => (
              <button
                key={t}
                disabled={idx !== stepIndex}
                onClick={() => {
                  sound.playTap();
                  if (idx + 1 >= tiers.length) {
                    finishGame(5);
                  } else {
                    setStepIndex(idx + 1);
                  }
                }}
                className={`w-full py-3.5 px-4 rounded-2xl font-semibold text-sm flex items-center justify-between transition ${
                  idx < stepIndex
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                    : idx === stepIndex
                      ? 'bg-amber-500 text-white shadow-md active:scale-95'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                <span>{t}</span>
                <span>{idx < stepIndex ? 'Packed' : idx === stepIndex ? 'Tap to Pack' : 'Waiting'}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 4. WASH DISHES / VACUUM CLEAN (Tap all 6 spots/plates!)
    if (miniGameId === 'wash_dishes' || miniGameId === 'vacuum_clean') {
      const isVac = miniGameId === 'vacuum_clean';
      const remaining = spots.filter(Boolean).length;
      return (
        <div className="space-y-4 text-center">
          <p className="text-sm text-slate-600">
            {isVac
              ? `Tap all ${remaining} dust bunnies around the house to ${hasVacuum ? 'vacuum' : 'sweep'} them clean!`
              : `Tap all ${remaining} soapy plates to scrub and rinse them!`}
          </p>
          {isVac && hasVacuum && (
            <div className="text-xs font-semibold text-cyan-700">
              Cyclone Vacuum Active (+$12 Bonus)
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            {spots.map((dirty, i) => (
              <button
                key={i}
                disabled={!dirty}
                onClick={() => {
                  sound.playSplash();
                  const next = spots.slice();
                  next[i] = false;
                  setSpots(next);
                  if (next.every((s) => !s)) {
                    finishGame(isVac && hasVacuum ? 12 : 0);
                  }
                }}
                className={`h-20 rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1 border-2 transition ${
                  dirty
                    ? isVac
                      ? 'bg-amber-100 border-amber-400 text-amber-900 active:scale-90'
                      : 'bg-sky-100 border-sky-400 text-sky-900 active:scale-90'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-600'
                }`}
              >
                {dirty ? (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>{isVac ? `Dust #${i + 1}` : `Plate #${i + 1}`}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Clean!</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 5. LAUNDRY (WASH & FOLD)
    if (miniGameId === 'wash_clothes' || miniGameId === 'fold_clothes') {
      const isFold = miniGameId === 'fold_clothes';
      const steps = isFold
        ? ['Fold Kurtis & Shirts', 'Fold Trousers & Towels', 'Stack in Wardrobe']
        : hasWasher
          ? ['Load Clothes & Detergent', 'Run Quick Spin Cycle', 'Unload Fresh Laundry']
          : ['Soak in Soap Bucket', 'Scrub & Rinse', 'Wring Out Water'];

      return (
        <div className="space-y-4 text-center">
          {!isFold && hasWasher && (
            <div className="text-xs font-semibold text-indigo-600">
              Washing Machine Active (+$10 Speed Bonus)
            </div>
          )}
          <div className="space-y-2.5">
            {steps.map((st, idx) => (
              <button
                key={st}
                disabled={idx !== stepIndex}
                onClick={() => {
                  sound.playSplash();
                  if (idx + 1 >= steps.length) {
                    finishGame(!isFold && hasWasher ? 10 : 0);
                  } else {
                    setStepIndex(idx + 1);
                  }
                }}
                className={`w-full py-3.5 px-4 rounded-2xl font-semibold text-sm flex items-center justify-between transition ${
                  idx < stepIndex
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                    : idx === stepIndex
                      ? 'bg-indigo-600 text-white shadow-md active:scale-95'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                <span>{st}</span>
                <span>{idx < stepIndex ? 'Done' : idx === stepIndex ? 'Tap' : '...'}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // 7. TIKTOK CREATOR STUDIO
    if (miniGameId === 'tiktok_video') {
      const bonusFollowers = (hasSmartphone ? 90 : 40) + (hasRingLight ? 70 : 0);
      return (
        <div className="space-y-5 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-fuchsia-100 text-fuchsia-600 flex items-center justify-center">
            <Video className="w-8 h-8" />
          </div>
          <p className="text-sm text-slate-600">
            Hit <strong>Record Pose!</strong> 3 times when the marker passes the pink beat zone! ({tiktokBeats}/3)
          </p>
          <div className="text-xs font-medium text-slate-500">
            Followers: {gameState.followers.toLocaleString()} · Likes: {gameState.likes.toLocaleString()}
          </div>
          <div className="relative h-9 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
            <div className="absolute inset-y-0 left-[35%] right-[35%] bg-fuchsia-400/70" />
            <div
              className="absolute top-1 bottom-1 w-3.5 rounded-full bg-slate-900 shadow"
              style={{ left: `calc(${tiktokBeatPos}% - 7px)` }}
            />
          </div>
          <button
            onClick={() => {
              sound.playCameraClick();
              const onBeat = tiktokBeatPos >= 32 && tiktokBeatPos <= 68;
              const nextBeats = tiktokBeats + 1;
              setTiktokBeats(nextBeats);
              if (nextBeats >= 3) {
                const earnedFollowers = bonusFollowers + (onBeat ? 60 : 25);
                const earnedLikes = Math.round(earnedFollowers * 2.4);
                finishGame(onBeat ? 25 : 10, earnedFollowers, earnedLikes);
              }
            }}
            className="w-full py-4 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-display font-bold text-lg shadow-lg active:scale-95 transition"
          >
            Record Pose! ({tiktokBeats}/3)
          </button>
        </div>
      );
    }

    // 9. EAT TOGETHER / WATCH TV / SLEEP
    if (miniGameId === 'eat_breakfast' || miniGameId === 'eat_dinner' || miniGameId === 'watch_tv' || miniGameId === 'sleep') {
      const isSleep = miniGameId === 'sleep';
      const isTV = miniGameId === 'watch_tv';
      return (
        <div className="space-y-5 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            {isSleep ? <Moon className="w-8 h-8" /> : isTV ? <Tv className="w-8 h-8" /> : <Utensils className="w-8 h-8" />}
          </div>
          <p className="text-sm text-slate-600">
            {isSleep
              ? 'Purnima & Umesh drift off peacefully. Waking up brings a fresh sunrise at 6:00 AM and saves your progress!'
              : isTV
                ? 'Choose a cozy show and clink evening mango drinks together on the sofa!'
                : 'Share a warm home-cooked meal together at the dining table!'}
          </p>
          <button
            onClick={() => finishGame(isTV && gameState.ownedItems.includes('television') ? 10 : 0)}
            className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-lg shadow-lg active:scale-95 transition"
          >
            {isSleep ? 'Goodnight & Start Next Day' : isTV ? 'Watch Movie Together' : 'Enjoy Meal Together'}
          </button>
        </div>
      );
    }

    return null;
  };

  const isBathroomMirrorMode = miniGameId === 'brush_teeth' || miniGameId === 'wash_face';
  const isCookingActivity =
    miniGameId === 'cook_breakfast' ||
    miniGameId === 'prepare_lunch' ||
    miniGameId === 'cook_dinner';
  const isLive3DChoreMode =
    (isCookingActivity && missingGroceries.length === 0) ||
    miniGameId === 'pack_tiffin' ||
    miniGameId === 'wash_dishes' ||
    miniGameId === 'vacuum_clean' ||
    miniGameId === 'wash_clothes' ||
    miniGameId === 'fold_clothes' ||
    miniGameId === 'eat_breakfast' ||
    miniGameId === 'eat_dinner' ||
    miniGameId === 'watch_tv' ||
    miniGameId === 'feed_fish' ||
    miniGameId === 'feed_cat' ||
    miniGameId === 'feed_dog' ||
    miniGameId === 'water_garden' ||
    miniGameId === 'tiktok_video' ||
    miniGameId === 'umesh_office';

  if (isBathroomMirrorMode) {
    const isBrush = miniGameId === 'brush_teeth';
    const isPasteStep = isBrush && brushPhase === 'paste';

    const handleTapMirrorAction = () => {
      if (doneBanner) return;
      onScrubTap?.();

      if (isPasteStep) {
        sound.playToothpasteSqueeze();
        const nextPaste = Math.min(100, pasteProgress + 34);
        setPasteProgress(nextPaste);
        if (nextPaste >= 100) {
          sound.playCoin();
          scheduleTimeout(() => {
            setBrushPhase('scrub');
          }, 220);
        }
        return;
      }

      if (isBrush) sound.playBrushScrub();
      else sound.playSplash();
      const next = Math.min(100, progress + 25);
      setProgress(next);
      if (next >= 100) finishGame(0);
    };

    const barWidth = isPasteStep ? pasteProgress : progress;

    return (
      <div
        onClick={handleTapMirrorAction}
        className="fixed inset-0 z-50 flex flex-col justify-between px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:p-4 cursor-pointer select-none"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-auto w-full max-w-md rounded-2xl bg-slate-900/85 border border-white/20 px-3.5 py-2.5 sm:px-4 sm:py-3 text-white flex items-center justify-between shadow-xl"
        >
          <div>
            <div className="text-[11px] font-semibold text-sky-300">
              Bathroom Mirror · {taskDef?.timeLabel ?? 'Morning'}
            </div>
            <div className="font-display text-sm sm:text-base font-bold">
              {isPasteStep
                ? 'Step 1: Squeeze Toothpaste on Brush'
                : isBrush
                  ? 'Step 2: Brush Teeth with Foam'
                  : 'Washing Face at Sink'}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Activity"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-auto w-full max-w-md rounded-2xl sm:rounded-3xl bg-white/95 border border-slate-200 p-3 sm:p-4 shadow-2xl space-y-2.5 sm:space-y-3"
        >
          {doneBanner ? (
            <div className="py-3 text-center space-y-1">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <div className="font-display text-lg font-bold text-slate-900">
                Sparkling Clean!
              </div>
              <div className="text-xs text-emerald-600 font-semibold">
                Coins, XP &amp; Happiness added!
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                <span>
                  {isPasteStep
                    ? 'Tap screen to squeeze toothpaste onto toothbrush bristles!'
                    : isBrush
                      ? 'Now tap screen to brush teeth side-to-side!'
                      : 'Tap screen to splash water & wash face!'}
                </span>
                <span className="font-mono-num text-sky-600 font-bold">{barWidth}%</span>
              </div>
              <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-150 ${
                    isPasteStep ? 'bg-cyan-500' : 'bg-sky-500'
                  }`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <button
                onClick={handleTapMirrorAction}
                className={`w-full py-3.5 rounded-2xl text-white font-display font-bold text-base shadow-lg active:scale-95 transition ${
                  isPasteStep
                    ? 'bg-cyan-600 hover:bg-cyan-700'
                    : 'bg-sky-500 hover:bg-sky-600'
                }`}
              >
                {isPasteStep
                  ? `Squeeze Toothpaste onto Brush! (${pasteProgress}%)`
                  : isBrush
                    ? `Tap to Brush Teeth! (${progress}%)`
                    : `Tap to Wash Face! (${progress}%)`}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (isLive3DChoreMode) {
    const isVac = miniGameId === 'vacuum_clean';
    const isDish = miniGameId === 'wash_dishes';
    const isTikTok = miniGameId === 'tiktok_video';
    const isTiffin = miniGameId === 'pack_tiffin';
    const isWashClothes = miniGameId === 'wash_clothes';
    const isFoldClothes = miniGameId === 'fold_clothes';
    const isEat = miniGameId === 'eat_breakfast' || miniGameId === 'eat_dinner';
    const isWatchTV = miniGameId === 'watch_tv';
    const isFeedFish = miniGameId === 'feed_fish';
    const isFeedCat = miniGameId === 'feed_cat';
    const isFeedDog = miniGameId === 'feed_dog';
    const isWaterGarden = miniGameId === 'water_garden';
    const isOfficeWork = miniGameId === 'umesh_office';

    const ingredients =
      miniGameId === 'cook_breakfast'
        ? ['Crack Eggs', 'Toast Bread', 'Brew Chai Tea']
        : miniGameId === 'prepare_lunch'
          ? ['Chop Veggies', 'Steam Basmati Rice', 'Simmer Dal Curry']
          : ['Sauté Spices', 'Roll Fresh Rotis', 'Plating Special Dish'];

    const tiffinTiers = [
      'Bottom Tier: Basmati Rice',
      'Middle Tier: Hot Curry',
      'Top Tier: Rotis & Sweet',
    ];

    const washSteps = [
      'Open Door & Load Clothes',
      'Pour Detergent & Shut Door',
      washSpinTaps === 0 ? 'Start High-Speed Spin' : 'Boost Rinse & Drain',
      'Unload Fresh Laundry',
    ];

    const foldSteps = [
      'Fold Kurtis & Shirts',
      'Fold Trousers & Towels',
      'Stack Fresh Laundry',
    ];

    const eatSteps =
      miniGameId === 'eat_breakfast'
        ? ['Taste Paratha & Rice', 'Enjoy Toast & Curry', 'Sip Mango Chai']
        : ['Taste Dal Curry & Rice', 'Enjoy Hot Rotis', 'Sip Sweet Mango Juice'];

    const tvSteps = [
      'Tune Bollywood Dance Show',
      'Switch to Live News 24x7',
      'Snack Popcorn & Finish Watching',
    ];

    const fishSteps = [
      'Sprinkle Tropical Flakes',
      'Wipe Aquarium Glass',
      'Turn Up Bubble Filter',
    ];

    const catSteps = [
      'Pour Salmon & Tuna Kibble',
      'Pour Fresh Creamy Milk',
      'Pet Whiskers Behind Ears',
    ];

    const dogSteps = [
      'Scoop Crunchy Dog Kibble',
      'Pour Cool Fresh Water',
      'Throw Red Ball for Fetch',
    ];

    const gardenSteps = [
      'Water Rose & Tulip Bed',
      'Sprinkle Marigold Blooms',
      'Mist Fresh Garden Leaves',
    ];

    const cleanedCount = spots.filter((s) => !s).length;

    const handleLive3DChoreTap = () => {
      if (doneBanner) return;
      onScrubTap?.();

      if (isDish || isVac) {
        if (isVac) sound.playVacuumHum();
        else sound.playDishScrub();
        const nextDirtyIdx = spots.findIndex(Boolean);
        if (nextDirtyIdx === -1) return;
        const next = spots.slice();
        next[nextDirtyIdx] = false;
        setSpots(next);
        const nowCleaned = next.filter((s) => !s).length;
        onStepProgress?.(nowCleaned);
        if (next.every((s) => !s)) {
          finishGame(isVac && hasVacuum ? 12 : 0);
        }
        return;
      }

      if (isCookingActivity) {
        sound.playSizzle();
        if (cookPhase === 'prep') {
          const nextStep = stepIndex + 1;
          onStepProgress?.(nextStep);
          if (nextStep >= ingredients.length) {
            setCookPhase('heat');
          } else {
            setStepIndex(nextStep);
          }
        } else {
          const perfect = heatPos >= 36 && heatPos <= 64;
          const bonus = (perfect ? 10 : 3) + (hasFridge ? 8 : 0);
          finishGame(bonus);
        }
        return;
      }

      if (isTiffin) {
        sound.playTap();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= tiffinTiers.length) {
          finishGame(5);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isWashClothes) {
        if (stepIndex === 0) {
          sound.playTap();
          setStepIndex(1);
          onStepProgress?.(1);
        } else if (stepIndex === 1) {
          sound.playSplash();
          setStepIndex(2);
          onStepProgress?.(2);
        } else if (stepIndex === 2) {
          sound.playWasherSpin();
          if (washSpinTaps === 0) {
            setWashSpinTaps(1);
          } else {
            setStepIndex(3);
            onStepProgress?.(3);
          }
        } else {
          sound.playTap();
          onStepProgress?.(4);
          finishGame(hasWasher ? 10 : 4);
        }
        return;
      }

      if (isFoldClothes) {
        sound.playTap();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= foldSteps.length) {
          finishGame(0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isEat) {
        if (stepIndex < 2) sound.playEatBite();
        else sound.playSipDrink();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= eatSteps.length) {
          finishGame(gameState.ownedItems.includes('dining_table_upgrade') ? 8 : 0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isWatchTV) {
        sound.playRemoteClick();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= tvSteps.length) {
          sound.stopTvChannelAudio();
          sound.playSipDrink();
          finishGame(gameState.ownedItems.includes('television') ? 10 : 4);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isFeedFish) {
        if (stepIndex === 1) sound.playDishScrub();
        else sound.playSplash();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= fishSteps.length) {
          finishGame(gameState.ownedItems.includes('pet_accessories') ? 10 : 0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isFeedCat) {
        if (stepIndex === 0) sound.playKibblePour();
        else if (stepIndex === 1) sound.playWaterPour();
        else {
          sound.playCatPurr();
          sound.playMeow();
        }
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= catSteps.length) {
          finishGame(gameState.ownedItems.includes('pet_accessories') ? 10 : 0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isFeedDog) {
        if (stepIndex === 0) sound.playKibblePour();
        else if (stepIndex === 1) sound.playWaterPour();
        else sound.playBark();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= dogSteps.length) {
          finishGame(gameState.ownedItems.includes('pet_accessories') ? 10 : 0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isWaterGarden) {
        sound.playWaterPour();
        const nextStep = stepIndex + 1;
        onStepProgress?.(nextStep);
        if (nextStep >= gardenSteps.length) {
          finishGame(0);
        } else {
          setStepIndex(nextStep);
        }
        return;
      }

      if (isTikTok) {
        sound.playCameraClick();
        const onBeat = tiktokBeatPos >= 32 && tiktokBeatPos <= 68;
        const nextBeats = tiktokBeats + 1;
        setTiktokBeats(nextBeats);
        onStepProgress?.(nextBeats);
        if (nextBeats >= 3) {
          const bonusFollowers = (hasSmartphone ? 90 : 40) + (hasRingLight ? 70 : 0);
          const earnedFollowers = bonusFollowers + (onBeat ? 60 : 25);
          const earnedLikes = Math.round(earnedFollowers * 2.4);
          finishGame(onBeat ? 25 : 10, earnedFollowers, earnedLikes);
        }
      }
    };

    const roomTag = isDish
      ? 'Kitchen Sink'
      : isCookingActivity || isTiffin
        ? 'Kitchen Stove'
        : isWashClothes || isFoldClothes
          ? 'Laundry Station'
          : isEat
            ? 'Dining Table'
            : isWatchTV
              ? 'Living Lounge TV'
              : isFeedFish
                ? 'Living Room Aquarium'
                : isFeedCat
                  ? 'Living Room · Whiskers'
                  : isFeedDog
                    ? 'Front Yard · Bruno'
                    : isWaterGarden
                      ? 'Front Garden Flowers'
                      : isOfficeWork
                        ? 'Skyline Office · Laptop Desk'
                        : isTikTok
                          ? 'Creator Studio'
                          : 'Living Hall';

    const accentTextClass = isTikTok
      ? 'text-fuchsia-300'
      : isWatchTV
        ? 'text-violet-300'
        : isWashClothes || isFoldClothes
          ? 'text-indigo-300'
          : isWaterGarden
            ? 'text-emerald-300'
            : isFeedCat || isFeedDog
              ? 'text-rose-300'
              : isVac || isDish || isFeedFish || isOfficeWork
                ? 'text-cyan-300'
                : 'text-amber-300';

    return (
      <div
        onClick={isOfficeWork ? undefined : handleLive3DChoreTap}
        className={`fixed inset-0 z-50 flex flex-col justify-between px-3 pt-[max(0.65rem,env(safe-area-inset-top))] pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:p-4 select-none ${
          isOfficeWork ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        {/* Top Compact HUD Bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto mx-auto w-full max-w-md rounded-2xl bg-slate-900/85 border border-white/20 px-3.5 py-2.5 sm:px-4 sm:py-3 text-white flex items-center justify-between shadow-xl"
        >
          {isOfficeWork ? (
            <>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <div className="text-[11px] font-semibold text-cyan-300">
                    Office Level {officeLevel}
                  </div>
                  <div className="font-display text-sm sm:text-base font-bold leading-tight">
                    {officeCareer.title}
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playTap();
                  onClose();
                }}
                aria-label="Cancel Office"
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-300/60 text-white text-xs font-bold flex items-center gap-1 shadow active:scale-95 transition shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            </>
          ) : (
            <>
              <div>
                <div className={`text-[11px] font-semibold ${accentTextClass}`}>
                  {`${roomTag} · ${taskDef?.timeLabel ?? 'Daily Chore'}`}
                </div>
                <div className="font-display text-sm sm:text-base font-bold">
                  {taskDef?.title ?? 'Household Activity'}
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close Activity"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Bottom Compact Control Dock — Center Screen Clear for 3D Action */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto mx-auto w-full max-w-md rounded-2xl sm:rounded-3xl bg-white/95 border border-slate-200 p-3 sm:p-4 shadow-2xl space-y-2.5 sm:space-y-3"
        >
          {doneBanner ? (
            <div className="py-3 text-center space-y-1">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <div className="font-display text-lg font-bold text-slate-900">
                {isTikTok
                  ? 'Viral Reel Filmed!'
                  : isCookingActivity
                    ? 'Delicious Meal Ready!'
                    : isEat
                      ? 'Hearty Family Meal!'
                      : isWatchTV
                        ? 'Cozy Movie Night!'
                        : isFeedFish
                          ? 'Happy Sparkling Aquarium!'
                          : isWaterGarden
                            ? 'Blooming Watered Garden!'
                            : isOfficeWork
                              ? 'Office Shift Complete!'
                              : 'Spotlessly Done!'}
              </div>
              <div className="text-xs text-emerald-600 font-semibold">
                {isOfficeWork
                  ? `Score ${officeCorrectCount}/${officePrompts.length} · Salary & Office XP earned!`
                  : 'Coins, XP & Happiness added!'}
              </div>
            </div>
          ) : (
            <>
              {(isDish || isVac) && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {isVac
                        ? `Tap screen to ${hasVacuum ? 'vacuum' : 'sweep'} dirt spot #${Math.min(6, cleanedCount + 1)}`
                        : `Tap screen to scrub soapy plate #${Math.min(6, cleanedCount + 1)}`}
                    </span>
                    <span className="font-mono-num text-cyan-700 font-bold">
                      {cleanedCount}/6
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {spots.map((dirty, idx) => (
                      <div
                        key={idx}
                        className={`h-3 rounded-full transition-colors ${
                          dirty
                            ? isVac
                              ? 'bg-amber-300'
                              : 'bg-sky-200'
                            : 'bg-emerald-500'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className={`w-full py-3.5 rounded-2xl text-white font-display font-bold text-base shadow-lg active:scale-95 transition ${
                      isVac
                        ? 'bg-cyan-600 hover:bg-cyan-700'
                        : 'bg-sky-500 hover:bg-sky-600'
                    }`}
                  >
                    {isVac
                      ? `Tap to Vacuum Spot #${Math.min(6, cleanedCount + 1)} (${cleanedCount}/6)`
                      : `Tap to Scrub Plate #${Math.min(6, cleanedCount + 1)} (${cleanedCount}/6)`}
                  </button>
                </>
              )}

              {isCookingActivity && cookPhase === 'prep' && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      Tap screen to add ingredient ({stepIndex + 1}/{ingredients.length})
                    </span>
                    {hasFridge && (
                      <span className="text-emerald-600 font-bold">Fridge +$8</span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {ingredients.map((ing, i) => (
                      <div
                        key={ing}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold flex flex-col items-center gap-1 ${
                          i < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : i === stepIndex
                              ? 'bg-orange-50 border-orange-400 text-orange-700'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {i < stepIndex ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Flame className="w-4 h-4" />
                        )}
                        <span className="leading-tight">{ing}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    Tap to {ingredients[stepIndex]}!
                  </button>
                </>
              )}

              {isCookingActivity && cookPhase === 'heat' && (
                <>
                  <div className="text-xs font-semibold text-slate-600 text-center">
                    Tap screen when the flame marker hits the green sweet spot!
                  </div>
                  <div className="relative h-7 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                    <div className="absolute inset-y-0 left-[38%] right-[38%] bg-emerald-400/80" />
                    <div
                      className="absolute top-1 bottom-1 w-3 rounded-full bg-slate-900 shadow"
                      style={{ left: `calc(${heatPos}% - 6px)` }}
                    />
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    Serve Hot Meal!
                  </button>
                </>
              )}

              {isTiffin && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Tap screen to pack Umesh’s steel tiffin!</span>
                    <span className="font-mono-num text-amber-700 font-bold">
                      {stepIndex}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {tiffinTiers.map((tier, idx) => (
                      <div
                        key={tier}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-amber-50 border-amber-400 text-amber-800'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {tier.split(': ')[1]}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    Pack {tiffinTiers[stepIndex].split(': ')[1]}! ({stepIndex}/3)
                  </button>
                </>
              )}

              {isWashClothes && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? 'Tap to load dirty clothes into the open drum'
                        : stepIndex === 1
                          ? 'Tap to pour detergent & lock the door'
                          : stepIndex === 2
                            ? washSpinTaps === 0
                              ? 'Drum is washing! Tap to boost turbo spin'
                              : 'Soapy rinse spinning fast — tap to finish wash!'
                            : 'Wash complete! Tap to unload fresh laundry'}
                    </span>
                    <span className="font-mono-num text-indigo-600 font-bold">
                      {stepIndex + 1}/4
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Load', 'Soap', 'Spin', 'Unload'].map((lbl, idx) => (
                      <div
                        key={lbl}
                        className={`px-1.5 py-2 rounded-xl border text-center text-[11px] font-bold transition ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {washSteps[stepIndex]}! ({stepIndex + 1}/4)
                  </button>
                </>
              )}

              {isFoldClothes && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Tap screen to fold &amp; stack clean laundry!</span>
                    <span className="font-mono-num text-indigo-600 font-bold">
                      {stepIndex}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {foldSteps.map((st, idx) => (
                      <div
                        key={st}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {st.replace('Fold ', '').replace('Stack ', '')}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {foldSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isEat && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex < 2
                        ? 'Tap screen to take another warm bite together!'
                        : 'Tap screen to clink glasses & sip mango juice!'}
                    </span>
                    <span className="font-mono-num text-amber-700 font-bold">
                      {stepIndex + 1}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {eatSteps.map((st, idx) => (
                      <div
                        key={st}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-amber-50 border-amber-400 text-amber-800'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {st.replace('Taste ', '').replace('Enjoy ', '').replace('Sip ', '')}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {eatSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isWatchTV && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? 'Action Movie playing! Pick any channel or tap next'
                        : stepIndex === 1
                          ? 'Bollywood Dance Show with live music! Tap any channel'
                          : 'Nepal Live News 24x7! Tap to finish or switch channels'}
                    </span>
                    <span className="font-mono-num text-violet-700 font-bold">
                      Ch.{Math.min(3, stepIndex + 1)}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Ch.1 Action', idx: 0 },
                      { label: 'Ch.2 Dance', idx: 1 },
                      { label: 'Ch.3 News', idx: 2 },
                    ].map(({ label, idx }) => (
                      <button
                        type="button"
                        key={label}
                        onClick={(e) => {
                          e.stopPropagation();
                          sound.playRemoteClick();
                          setStepIndex(idx);
                          onStepProgress?.(idx);
                        }}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold transition active:scale-95 ${
                          stepIndex === idx
                            ? 'bg-violet-600 border-violet-700 text-white shadow'
                            : 'bg-violet-50 hover:bg-violet-100 border-violet-200 text-violet-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLive3DChoreTap();
                      }}
                      className="flex-1 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-display font-bold text-sm sm:text-base shadow-lg active:scale-95 transition"
                    >
                      {stepIndex === 0
                        ? 'Next: Bollywood Dance Show (1/3)'
                        : stepIndex === 1
                          ? 'Next: Nepal Live News (2/3)'
                          : 'Snack Popcorn & Finish TV (3/3)'}
                    </button>
                  </div>
                </>
              )}

              {isFeedFish && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? 'Tap screen to sprinkle tropical flakes for hungry fish!'
                        : stepIndex === 1
                          ? 'Tap screen to wipe the glass walls crystal clear!'
                          : 'Tap screen to boost oxygen bubbles & finish!'}
                    </span>
                    <span className="font-mono-num text-cyan-700 font-bold">
                      {stepIndex + 1}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Feed Flakes', 'Clean Glass', 'Bubble Filter'].map((lbl, idx) => (
                      <div
                        key={lbl}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-cyan-50 border-cyan-400 text-cyan-800'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {fishSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isFeedCat && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? 'Tap screen to pour crunchy salmon & tuna kibble into the bowl!'
                        : stepIndex === 1
                          ? 'Tap screen to pour fresh creamy milk for Whiskers!'
                          : 'Tap screen to gently pet Whiskers behind the ears!'}
                    </span>
                    <span className="font-mono-num text-rose-600 font-bold">
                      {stepIndex + 1}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Tuna Kibble', 'Fresh Milk', 'Pet Whiskers'].map((lbl, idx) => (
                      <div
                        key={lbl}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-rose-50 border-rose-400 text-rose-800'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {catSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isFeedDog && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? "Tap screen to scoop crunchy kibble into Bruno's bowl!"
                        : stepIndex === 1
                          ? 'Tap screen to pour cool fresh water for Bruno!'
                          : 'Tap screen to cheer as Bruno fetches his red ball!'}
                    </span>
                    <span className="font-mono-num text-rose-600 font-bold">
                      {stepIndex + 1}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Dog Kibble', 'Cool Water', 'Play Fetch'].map((lbl, idx) => (
                      <div
                        key={lbl}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-rose-50 border-rose-400 text-rose-800'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {dogSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isWaterGarden && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>
                      {stepIndex === 0
                        ? 'Tap screen to pour fresh water over roses & tulips!'
                        : stepIndex === 1
                          ? 'Tap screen to sprinkle the marigold flower bed!'
                          : 'Tap screen to mist leafy green garden plants!'}
                    </span>
                    <span className="font-mono-num text-emerald-700 font-bold">
                      {stepIndex + 1}/3
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {['Roses & Tulips', 'Marigolds', 'Garden Leaves'].map((lbl, idx) => (
                      <div
                        key={lbl}
                        className={`px-2 py-2 rounded-xl border text-center text-[11px] font-bold ${
                          idx < stepIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                            : idx === stepIndex
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                        }`}
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    {gardenSteps[stepIndex]}! ({stepIndex + 1}/3)
                  </button>
                </>
              )}

              {isTikTok && (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>Hit the pink beat zone while Purnima dances!</span>
                    <span className="font-mono-num text-fuchsia-600 font-bold">
                      {tiktokBeats}/3
                    </span>
                  </div>
                  <div className="relative h-7 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                    <div className="absolute inset-y-0 left-[35%] right-[35%] bg-fuchsia-400/75" />
                    <div
                      className="absolute top-1 bottom-1 w-3.5 rounded-full bg-slate-900 shadow"
                      style={{ left: `calc(${tiktokBeatPos}% - 7px)` }}
                    />
                  </div>
                  <button
                    onClick={handleLive3DChoreTap}
                    className="w-full py-3.5 rounded-2xl bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-display font-bold text-base shadow-lg active:scale-95 transition"
                  >
                    Tap to Record Dance Pose! ({tiktokBeats}/3)
                  </button>
                </>
              )}

              {isOfficeWork && officePrompts[officePromptIdx] && (
                <>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 font-bold text-[11px] shrink-0">
                      Question {officePromptIdx + 1}/{officePrompts.length}
                    </span>
                    <span className="text-[11px] font-bold text-indigo-700 shrink-0">
                      Lv.{officeLevel}
                    </span>
                  </div>
                  <div className="text-slate-900 font-bold text-sm leading-snug">
                    {officePrompts[officePromptIdx].q}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {officePrompts[officePromptIdx].options.map((opt) => {
                      const isAns = opt === officePrompts[officePromptIdx].ans;
                      const isSel = officeFeedback?.selected === opt;
                      let btnStyle =
                        'border-slate-300 bg-sky-50 hover:bg-sky-500 hover:text-white hover:border-sky-600 text-slate-800';
                      if (officeFeedback) {
                        if (isAns) {
                          btnStyle = 'border-emerald-600 bg-emerald-500 text-white shadow';
                        } else if (isSel && !officeFeedback.isCorrect) {
                          btnStyle = 'border-rose-600 bg-rose-500 text-white';
                        } else {
                          btnStyle = 'border-slate-200 bg-slate-100 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          disabled={Boolean(officeFeedback)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (officeFeedback || doneBanner) return;
                            const currentQ = officePrompts[officePromptIdx];
                            const correct = opt === currentQ.ans;
                            const nextCorrect = correct ? officeCorrectCount + 1 : officeCorrectCount;
                            if (correct) sound.playCoin();
                            else sound.playTap();
                            onScrubTap?.();
                            setOfficeCorrectCount(nextCorrect);
                            setOfficeFeedback({ selected: opt, isCorrect: correct, ans: currentQ.ans });
                            scheduleTimeout(() => {
                              setOfficeFeedback(null);
                              if (officePromptIdx + 1 >= officePrompts.length) {
                                const bonus = Math.round(
                                  (nextCorrect / officePrompts.length) * (20 + officeLevel * 15)
                                );
                                finishGame(bonus);
                              } else {
                                setOfficePromptIdx((i) => i + 1);
                              }
                            }, 360);
                          }}
                          className={`py-3 px-2 rounded-xl border text-center font-bold text-xs active:scale-95 transition ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <div className="text-xs font-semibold text-orange-600">
              {taskDef?.timeLabel ?? 'Daily Activity'}
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              {taskDef?.title ?? 'Household Activity'}
            </h3>
          </div>
          <button
            onClick={handleSafeClose}
            aria-label="Close Activity"
            className="w-10 h-10 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {doneBanner ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
              <div className="font-display text-xl font-bold text-slate-900">
                Activity Complete!
              </div>
              <div className="text-sm text-emerald-600 font-semibold">
                Coins, XP & Happiness added to your family!
              </div>
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </div>
    </div>
  );
};
