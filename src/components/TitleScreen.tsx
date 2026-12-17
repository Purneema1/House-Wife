import React, { useEffect, useState } from 'react';
import { Download, Globe, Images, RotateCcw, Settings } from 'lucide-react';
import titleSceneLandscapeImg from '../assets/images/title_scene_landscape.webp';
import titleScenePortraitImg from '../assets/images/title_scene_portrait.webp';
import { HOUSE_LEVELS } from '../game/catalog';
import { sound } from '../game/sound';
import { GameState } from '../game/types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface TitleScreenProps {
  gameState: GameState;
  hasSave: boolean;
  isFullscreen?: boolean;
  onEnterFullscreen?: () => void;
  onPlay: () => void;
  onNewGame: () => void;
  onOpenAlbum: () => void;
  onOpenSettings: () => void;
  onlineUserName?: string | null;
  liveOnlineCount?: number;
  onOpenOnlineHub?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  gameState,
  hasSave,
  isFullscreen = false,
  onEnterFullscreen,
  onPlay,
  onNewGame,
  onOpenAlbum,
  onOpenSettings,
  onlineUserName = null,
  liveOnlineCount = 0,
  onOpenOnlineHub,
}) => {
  const [isPortraitView, setIsPortraitView] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight >= window.innerWidth : true
  );
  const [imageFailed, setImageFailed] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  useEffect(() => {
    const syncOrientation = () => {
      setIsPortraitView(window.innerHeight >= window.innerWidth);
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    document.addEventListener('fullscreenchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
      document.removeEventListener('fullscreenchange', syncOrientation);
    };
  }, []);

  const activeTitleSrc = isPortraitView ? titleScenePortraitImg : titleSceneLandscapeImg;
  const levelDef = HOUSE_LEVELS[gameState.level - 1];
  const hasProgress = hasSave && gameState.started;

  return (
    <div
      className="fixed inset-0 w-full h-full z-40 overflow-hidden select-none bg-gradient-to-b from-sky-400 via-amber-200 to-emerald-600"
    >

      {/* Fast WebP full-bleed illustrated scene featuring the House, Purnima & Umesh (steady 1:1 framing, no zoom) */}
      {!imageFailed && (
        <img
          src={activeTitleSrc}
          alt="House Wife cozy home with Purnima and Umesh in the sunny garden"
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Subtle animated sunlit shimmer & floating garden sparkles */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full bg-radial from-amber-200/50 via-yellow-200/20 to-transparent blur-2xl title-sun-glow" />
      <span className="pointer-events-none absolute top-[22%] left-[12%] w-2.5 h-2.5 rounded-full bg-amber-200/90 shadow-[0_0_12px_rgba(253,224,71,0.95)] title-sparkle-a" />
      <span className="pointer-events-none absolute top-[32%] right-[14%] w-2 h-2 rounded-full bg-yellow-100/90 shadow-[0_0_10px_rgba(254,240,138,0.95)] title-sparkle-b" />
      <span className="pointer-events-none absolute bottom-[34%] left-[16%] w-2 h-2 rounded-full bg-emerald-200/85 shadow-[0_0_10px_rgba(167,243,208,0.9)] title-sparkle-c" />
      <span className="pointer-events-none absolute bottom-[38%] right-[18%] w-2.5 h-2.5 rounded-full bg-amber-100/90 shadow-[0_0_12px_rgba(253,230,138,0.95)] title-sparkle-d" />

      {/* Subtle bottom contrast vignette so buttons always pop crisply over sunlit grass */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-emerald-950/55 via-emerald-950/20 to-transparent" />

      {/* Title Logo (top sky) + Center Scene Window + Play/Settings Controls (bottom grass) */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] landscape:pt-[max(0.5rem,env(safe-area-inset-top))] landscape:pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
        {/* Arched 3D Cartoon Golden "DREAM LIFE" Logo (bigger letters, placed slightly lower) */}
        <div className="w-full max-w-[370px] sm:max-w-[460px] landscape:max-w-[310px] lg:landscape:max-w-[410px] mt-7 sm:mt-10 landscape:mt-3 lg:landscape:mt-6 title-logo-enter">
          <div className="title-logo-float">
            <svg
              viewBox="0 0 600 230"
              className="w-full h-auto overflow-visible drop-shadow-[0_8px_14px_rgba(30,27,75,0.35)]"
              role="img"
              aria-label="Dream Life"
            >
              <defs>
                <linearGradient id="houseGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fffbeb" />
                  <stop offset="28%" stopColor="#fde047" />
                  <stop offset="72%" stopColor="#facc15" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
                <linearGradient id="wifeGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fef9c3" />
                  <stop offset="32%" stopColor="#fde047" />
                  <stop offset="78%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
                <path id="houseArchPath" d="M 60 88 Q 300 46 540 88" />
                <path id="wifeArchPath" d="M 50 174 Q 300 214 550 174" />
              </defs>

              {/* 3D Extruded Shadow Layer */}
              <g transform="translate(0, 9)">
                <text
                  fontFamily="'Outfit', system-ui, sans-serif"
                  fontWeight="900"
                  fontSize="86"
                  letterSpacing="5"
                  fill="#451a03"
                  stroke="#451a03"
                  strokeWidth="22"
                  strokeLinejoin="round"
                >
                  <textPath href="#houseArchPath" startOffset="50%" textAnchor="middle">
                    DREAM
                  </textPath>
                </text>
                <text
                  fontFamily="'Outfit', system-ui, sans-serif"
                  fontWeight="900"
                  fontSize="122"
                  letterSpacing="6"
                  fill="#451a03"
                  stroke="#451a03"
                  strokeWidth="26"
                  strokeLinejoin="round"
                >
                  <textPath href="#wifeArchPath" startOffset="50%" textAnchor="middle">
                    LIFE
                  </textPath>
                </text>
              </g>

              {/* Warm Inner Bevel Layer */}
              <g transform="translate(0, 4)">
                <text
                  fontFamily="'Outfit', system-ui, sans-serif"
                  fontWeight="900"
                  fontSize="86"
                  letterSpacing="5"
                  fill="#c2410c"
                  stroke="#7c2d12"
                  strokeWidth="17"
                  strokeLinejoin="round"
                >
                  <textPath href="#houseArchPath" startOffset="50%" textAnchor="middle">
                    DREAM
                  </textPath>
                </text>
                <text
                  fontFamily="'Outfit', system-ui, sans-serif"
                  fontWeight="900"
                  fontSize="122"
                  letterSpacing="6"
                  fill="#c2410c"
                  stroke="#7c2d12"
                  strokeWidth="21"
                  strokeLinejoin="round"
                >
                  <textPath href="#wifeArchPath" startOffset="50%" textAnchor="middle">
                    LIFE
                  </textPath>
                </text>
              </g>

              {/* Main Glossy Golden Face */}
              <text
                fontFamily="'Outfit', system-ui, sans-serif"
                fontWeight="900"
                fontSize="86"
                letterSpacing="5"
                fill="url(#houseGoldGrad)"
                stroke="#78350f"
                strokeWidth="10"
                strokeLinejoin="round"
                paintOrder="stroke fill"
              >
                <textPath href="#houseArchPath" startOffset="50%" textAnchor="middle">
                  DREAM
                </textPath>
              </text>
              <text
                fontFamily="'Outfit', system-ui, sans-serif"
                fontWeight="900"
                fontSize="122"
                letterSpacing="6"
                fill="url(#wifeGoldGrad)"
                stroke="#78350f"
                strokeWidth="12"
                strokeLinejoin="round"
                paintOrder="stroke fill"
              >
                <textPath href="#wifeArchPath" startOffset="50%" textAnchor="middle">
                  LIFE
                </textPath>
              </text>
            </svg>
          </div>
        </div>

        {/* Open Center Window so House, Purnima & Umesh shine unobstructed */}
        <div className="flex-1" />

        {/* Bottom Casual-Game Glossy PLAY, NEW GAME & SETTINGS Animated Buttons */}
        <div className="pointer-events-auto w-full max-w-[260px] sm:max-w-[290px] flex flex-col items-center gap-2.5">
          <div className="w-full title-btn-enter-1">
            <button
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playTap();
                onPlay();
              }}
              className="title-play-pulse relative overflow-hidden w-full h-14 sm:h-16 rounded-2xl bg-gradient-to-b from-fuchsia-400 via-purple-500 to-purple-700 border-2 border-purple-950 shadow-[0_6px_0_#3b0764,0_12px_24px_rgba(15,23,42,0.45)] flex items-center justify-center hover:brightness-110 active:translate-y-1 active:shadow-[0_2px_0_#3b0764] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 whitespace-nowrap"
            >
              <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep" />
              <span className="pointer-events-none absolute inset-x-3 top-1.5 h-2.5 rounded-full bg-white/30" />
              <span className="relative font-display text-3xl sm:text-4xl font-black tracking-wider text-white drop-shadow-[0_3px_0_rgba(59,7,100,0.95)]">
                PLAY
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2.5 w-full">
            {hasProgress ? (
              <>
                <div className="flex-1 title-btn-enter-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playTap();
                      onNewGame();
                    }}
                    className="group title-btn-float-a relative overflow-hidden w-full h-12 rounded-2xl bg-gradient-to-b from-sky-300 via-sky-500 to-blue-700 border-2 border-blue-950 shadow-[0_4px_0_#1e3a8a,0_8px_16px_rgba(15,23,42,0.4)] px-4 flex items-center justify-center gap-2 text-white font-display font-extrabold text-sm tracking-wide hover:brightness-110 active:translate-y-0.5 active:shadow-[0_2px_0_#1e3a8a] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
                  >
                    <span className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/35 to-transparent title-sheen-sweep-delayed" />
                    <span className="pointer-events-none absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/30" />
                    <RotateCcw className="relative w-4 h-4 drop-shadow-[0_2px_0_rgba(30,58,138,0.85)] group-hover:-rotate-90 transition-transform duration-300" />
                    <span className="relative drop-shadow-[0_2px_0_rgba(30,58,138,0.85)]">NEW GAME</span>
                  </button>
                </div>
                <div className="title-btn-enter-3">
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playTap();
                      onOpenSettings();
                    }}
                    aria-label="Settings"
                    title="Settings"
                    className="group title-btn-float-b relative overflow-hidden w-12 h-12 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_4px_0_#78350f,0_8px_16px_rgba(15,23,42,0.4)] flex items-center justify-center text-amber-950 hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#78350f] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white shrink-0"
                  >
                    <span className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep-delayed" />
                    <span className="pointer-events-none absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/40" />
                    <Settings className="relative w-6 h-6 stroke-[2.5] title-gear-spin group-hover:rotate-90 transition-transform duration-300" />
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full title-btn-enter-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playTap();
                    onOpenSettings();
                  }}
                  className="group title-btn-float-a relative overflow-hidden w-full h-12 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_4px_0_#78350f,0_8px_16px_rgba(15,23,42,0.4)] px-5 flex items-center justify-center gap-2 text-amber-950 font-display font-black text-base tracking-wide hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#78350f] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white whitespace-nowrap"
                >
                  <span className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep-delayed" />
                  <span className="pointer-events-none absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/40" />
                  <Settings className="relative w-5 h-5 stroke-[2.5] title-gear-spin group-hover:rotate-90 transition-transform duration-300" />
                  <span className="relative">SETTINGS</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              onClick={() => {
                sound.unlockAudio();
                sound.playTap();
                onOpenAlbum();
              }}
              className="title-btn-enter-3 flex-1 h-10 rounded-xl bg-white/90 hover:bg-white border-2 border-amber-900/80 shadow-[0_3px_0_rgba(120,53,15,0.85),0_6px_14px_rgba(15,23,42,0.3)] px-2.5 flex items-center justify-center gap-1.5 text-amber-950 font-display font-bold text-[11px] tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
            >
              <Images className="w-4 h-4 text-amber-700 shrink-0" />
              <span>ALBUM</span>
            </button>

            {onOpenOnlineHub && (
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playTap();
                  onOpenOnlineHub();
                }}
                className="title-btn-enter-3 flex-1 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 border-2 border-emerald-950 shadow-[0_3px_0_#064e3b,0_6px_14px_rgba(15,23,42,0.3)] px-2.5 flex items-center justify-center gap-1.5 text-slate-950 font-display font-extrabold text-[11px] tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>
                  {liveOnlineCount > 0 ? `ONLINE (${liveOnlineCount})` : 'ONLINE HUB'}
                </span>
              </button>
            )}
          </div>

          {onlineUserName && (
            <div className="title-meta-fade text-[11px] font-bold text-emerald-100 drop-shadow-[0_2px_4px_rgba(15,23,42,0.95)] text-center">
              Cloud Synced: {onlineUserName}
            </div>
          )}

          {isInstallable && !isInstalled && (
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                void install();
              }}
              className="title-btn-enter-3 w-full h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 border-2 border-emerald-900 shadow-[0_3px_0_#064e3b,0_6px_14px_rgba(15,23,42,0.35)] px-4 flex items-center justify-center gap-2 text-white font-display font-bold text-xs tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>INSTALL APP</span>
            </button>
          )}

          {hasProgress && (
            <div className="title-meta-fade text-xs font-bold text-white/95 tracking-wide drop-shadow-[0_2px_4px_rgba(15,23,42,0.9)] text-center tabular-nums">
              Day {gameState.day} · {levelDef.name} · ${gameState.money.toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

