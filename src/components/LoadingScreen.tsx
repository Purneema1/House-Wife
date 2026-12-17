import React, { useEffect, useState } from 'react';
import { Home, Sparkles } from 'lucide-react';
import titleSceneLandscapeImg from '../assets/images/title_scene_landscape.webp';
import titleScenePortraitImg from '../assets/images/title_scene_portrait.webp';

interface LoadingScreenProps {
  visible: boolean;
  exiting: boolean;
  progress: number;
  stage: string;
  day: number;
  houseName: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  visible,
  exiting,
  progress,
  stage,
  day,
  houseName,
}) => {
  const [isPortraitView, setIsPortraitView] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight >= window.innerWidth : true
  );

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

  if (!visible) return null;

  const clampedPct = Math.max(0, Math.min(100, Math.round(progress)));
  const bgSrc = isPortraitView ? titleScenePortraitImg : titleSceneLandscapeImg;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading game world ${clampedPct}%`}
      className={`fixed inset-0 w-full h-full z-[120] overflow-hidden select-none bg-gradient-to-b from-sky-400 via-amber-200 to-emerald-600 transition-opacity duration-300 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
    >
      {/* Crisp full-bleed scenic game artwork matching TitleScreen (100% full screen edge-to-edge) */}
      <img
        src={bgSrc}
        alt="Dream Life sunny home and garden"
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Warm sunlit glow & gentle floating garden sparkles */}
      <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-radial from-amber-200/45 via-yellow-200/15 to-transparent blur-2xl title-sun-glow" />
      <span className="pointer-events-none absolute top-[22%] left-[12%] w-2.5 h-2.5 rounded-full bg-amber-200/90 shadow-[0_0_12px_rgba(253,224,71,0.95)] title-sparkle-a" />
      <span className="pointer-events-none absolute top-[30%] right-[14%] w-2 h-2 rounded-full bg-yellow-100/90 shadow-[0_0_10px_rgba(254,240,138,0.95)] title-sparkle-b" />
      <span className="pointer-events-none absolute bottom-[34%] left-[16%] w-2 h-2 rounded-full bg-emerald-200/85 shadow-[0_0_10px_rgba(167,243,208,0.9)] title-sparkle-c" />

      {/* Gentle bottom readability vignette over grass */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-emerald-950/75 via-emerald-950/35 to-transparent" />

      {/* Full-Screen Scenic Layout: Top Game Logo + Open Center Scene + Clean Bottom Loading Bar */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-between pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] landscape:pt-[max(0.45rem,env(safe-area-inset-top))] landscape:pb-[max(0.85rem,env(safe-area-inset-bottom))]">
        {/* Top Matching Cartoon Golden "DREAM LIFE" Crest + Day Badge */}
        <div className="flex flex-col items-center w-full max-w-[330px] sm:max-w-[400px] landscape:max-w-[270px] lg:landscape:max-w-[350px] mt-4 sm:mt-6 landscape:mt-2">
          <svg
            viewBox="0 0 600 230"
            className="w-full h-auto overflow-visible drop-shadow-[0_8px_14px_rgba(30,27,75,0.38)]"
            role="img"
            aria-label="Dream Life"
          >
            <defs>
              <linearGradient id="loadDreamGold" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="28%" stopColor="#fde047" />
                <stop offset="72%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <linearGradient id="loadLifeGold" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="32%" stopColor="#fde047" />
                <stop offset="78%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ea580c" />
              </linearGradient>
              <path id="loadDreamArch" d="M 60 88 Q 300 46 540 88" />
              <path id="loadLifeArch" d="M 50 174 Q 300 214 550 174" />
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
                <textPath href="#loadDreamArch" startOffset="50%" textAnchor="middle">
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
                <textPath href="#loadLifeArch" startOffset="50%" textAnchor="middle">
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
                <textPath href="#loadDreamArch" startOffset="50%" textAnchor="middle">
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
                <textPath href="#loadLifeArch" startOffset="50%" textAnchor="middle">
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
              fill="url(#loadDreamGold)"
              stroke="#78350f"
              strokeWidth="10"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              <textPath href="#loadDreamArch" startOffset="50%" textAnchor="middle">
                DREAM
              </textPath>
            </text>
            <text
              fontFamily="'Outfit', system-ui, sans-serif"
              fontWeight="900"
              fontSize="122"
              letterSpacing="6"
              fill="url(#loadLifeGold)"
              stroke="#78350f"
              strokeWidth="12"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              <textPath href="#loadLifeArch" startOffset="50%" textAnchor="middle">
                LIFE
              </textPath>
            </text>
          </svg>

          <div className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_3px_0_#78350f] px-3.5 py-1 text-amber-950 font-display font-extrabold text-xs tracking-wide">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              Day {day} · {houseName}
            </span>
          </div>
        </div>

        {/* Open Scenic Center Window */}
        <div className="flex-1" />

        {/* Clean Bottom Game-Matched Progress Dock (no extra hint message) */}
        <div className="w-full max-w-xl rounded-2xl sm:rounded-3xl bg-slate-900/95 border-2 border-amber-300/75 px-4 py-3.5 sm:px-6 sm:py-4 shadow-[0_8px_0_rgba(120,53,15,0.6),0_18px_36px_rgba(15,23,42,0.5)] flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_3px_0_#78350f] flex items-center justify-center text-amber-950 shrink-0">
                <Home className="w-5 h-5 stroke-[2.4]" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider font-extrabold text-amber-300/90">
                  Loading World
                </div>
                <div className="text-xs sm:text-sm font-display font-bold text-white truncate">
                  {stage}
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-amber-400/15 border border-amber-300/40 px-2.5 py-1 font-mono-num text-sm sm:text-base font-extrabold text-amber-300 shrink-0">
              {clampedPct}%
            </div>
          </div>

          {/* Chunky Glossy 3D Game Progress Bar */}
          <div className="relative w-full h-4 sm:h-5 rounded-full bg-slate-950/90 border-2 border-amber-950/90 p-0.5 overflow-hidden shadow-inner">
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-amber-300 via-orange-400 to-fuchsia-500 transition-[width] duration-200 ease-out overflow-hidden"
              style={{ width: `${Math.max(4, clampedPct)}%` }}
            >
              <span className="pointer-events-none absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/40" />
              <span className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/45 to-transparent title-sheen-sweep" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
