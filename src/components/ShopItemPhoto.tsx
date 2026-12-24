import React from 'react';
import { OutfitId, ShoesId, ShopItemId, SunglassesId } from '../game/types';

interface DressIllustrationProps {
  mainColor: string;
  accentColor: string;
  trimColor?: string;
  luxury?: boolean;
  gradId?: string;
}

const SparkleDots: React.FC<{ color?: string }> = ({ color = '#fde047' }) => (
  <g fill={color}>
    <path d="M22 18 L24 23 L29 25 L24 27 L22 32 L20 27 L15 25 L20 23 Z" />
    <path d="M97 22 L98.5 26 L102.5 27.5 L98.5 29 L97 33 L95.5 29 L91.5 27.5 L95.5 26 Z" opacity="0.92" />
    <circle cx="94" cy="68" r="2.2" opacity="0.8" />
    <circle cx="26" cy="64" r="1.8" opacity="0.75" />
  </g>
);

const DressIllustration: React.FC<DressIllustrationProps> = ({
  mainColor,
  accentColor,
  trimColor = '#ffffff',
  luxury = false,
  gradId,
}) => {
  const safeId = (gradId ?? mainColor).replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`bg-${safeId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentColor} />
          <stop offset="100%" stopColor={luxury ? '#fffbeb' : '#ffffff'} />
        </linearGradient>
      </defs>
      <rect width="120" height="96" rx="10" fill={`url(#bg-${safeId})`} />
      <ellipse cx="60" cy="86" rx="28" ry="4" fill="#0f172a" opacity="0.14" />
      {/* Brass hanger */}
      <path d="M60 11 C60 6 66 6 66 10 C66 13 60 14 60 16" fill="none" stroke={luxury ? '#eab308' : '#b45309'} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M41 26 L60 16 L79 26" fill="none" stroke={luxury ? '#f59e0b' : '#d97706'} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Bodice */}
      <path d="M46 25 L52 24 L56 30 L64 30 L68 24 L74 25 L71 45 L49 45 Z" fill={mainColor} stroke={luxury ? trimColor : '#0f172a'} strokeOpacity={luxury ? 0.6 : 0.18} strokeWidth={luxury ? 1.4 : 1} />
      {/* Belt / waist ribbon */}
      <rect x="48" y="44" width="24" height="4.5" rx="2" fill={trimColor} opacity="0.95" />
      {luxury && <circle cx="60" cy="46.2" r="2.8" fill="#ffffff" stroke="#d97706" strokeWidth="1" />}
      {/* Pleated flared skirt */}
      <path d={luxury ? 'M48 48 L72 48 L90 83 Q60 89 30 83 Z' : 'M49 48 L71 48 L84 82 Q60 87 36 82 Z'} fill={mainColor} stroke={luxury ? trimColor : '#0f172a'} strokeOpacity={luxury ? 0.55 : 0.16} strokeWidth={luxury ? 1.4 : 1} />
      {/* Soft pleat lines */}
      <path d="M54 48 L45 83 M60 48 L60 85 M66 48 L75 83" stroke={luxury ? trimColor : '#0f172a'} strokeOpacity={luxury ? 0.38 : 0.14} strokeWidth="1.2" />
      {/* Subtle sheen & hem embroidery */}
      <path d={luxury ? 'M35 77 Q60 83 85 77' : 'M41 77 Q60 82 79 77'} fill="none" stroke={trimColor} strokeWidth={luxury ? 2.2 : 1.6} strokeDasharray={luxury ? '4 2' : '3 3'} opacity="0.95" />
      {luxury && <path d="M32 72 Q60 77 88 72" fill="none" stroke={trimColor} strokeWidth="1.2" opacity="0.7" />}
      {luxury && <SparkleDots color="#f59e0b" />}
    </svg>
  );
};

const SuitIllustration: React.FC<{
  mainColor: string;
  darkColor: string;
  tieColor: string;
  accentColor: string;
  luxury?: boolean;
  gradId?: string;
}> = ({ mainColor, darkColor, tieColor, accentColor, luxury = false, gradId }) => {
  const safeId = (gradId ?? mainColor).replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sbg-${safeId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accentColor} />
          <stop offset="100%" stopColor={luxury ? '#fffbeb' : '#ffffff'} />
        </linearGradient>
      </defs>
      <rect width="120" height="96" rx="10" fill={`url(#sbg-${safeId})`} />
      <ellipse cx="60" cy="87" rx="28" ry="4" fill="#0f172a" opacity="0.14" />
      {/* Hanger */}
      <path d="M60 11 C60 6 66 6 66 10 C66 13 60 14 60 16" fill="none" stroke={luxury ? '#eab308' : '#b45309'} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M36 27 L60 16 L84 27" fill="none" stroke={luxury ? '#f59e0b' : '#d97706'} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Trousers */}
      <path d="M46 57 L74 57 L76 84 L63 84 L60 67 L57 84 L44 84 Z" fill={darkColor} stroke="#0f172a" strokeOpacity="0.18" strokeWidth="1" />
      {/* Rolled cuff bars */}
      <rect x="44" y="79" width="13" height="4" rx="1.5" fill={mainColor} opacity="0.9" />
      <rect x="63" y="79" width="13" height="4" rx="1.5" fill={mainColor} opacity="0.9" />
      {/* Shirt sleeves & chest */}
      <path d="M36 28 L46 25 L74 25 L84 28 L91 54 L81 56 L76 38 L74 58 L46 58 L44 38 L39 56 L29 54 Z" fill="#fefce8" stroke="#cbd5e1" strokeWidth="1" />
      {/* Waistcoat / Sherwani Body */}
      <path d="M45 25 L54 25 L60 39 L66 25 L75 25 L76 59 L60 55 L44 59 Z" fill={mainColor} stroke={luxury ? '#fbbf24' : darkColor} strokeWidth={luxury ? 1.5 : 1.1} />
      {/* Lapel trims */}
      <path d="M49 25 L59 41 M71 25 L61 41" stroke={darkColor} strokeWidth="2.6" strokeLinecap="round" />
      {/* Bowtie / collar jewel */}
      <path d="M52 25 L60 28 L52 31 Z M68 25 L60 28 L68 31 Z" fill={tieColor} />
      <circle cx="60" cy="28" r="2.2" fill={tieColor} stroke="#0f172a" strokeOpacity="0.2" strokeWidth="0.6" />
      {/* Brass / gold waistcoat buttons */}
      <circle cx="60" cy="43" r="1.5" fill={luxury ? '#fef08a' : '#f59e0b'} />
      <circle cx="60" cy="48.5" r="1.5" fill={luxury ? '#fef08a' : '#f59e0b'} />
      <circle cx="60" cy="54" r="1.5" fill={luxury ? '#fef08a' : '#f59e0b'} />
      {luxury && <SparkleDots color="#f59e0b" />}
    </svg>
  );
};

export const OutfitPhoto: React.FC<{ outfitId: OutfitId; className?: string }> = ({
  outfitId,
  className = 'w-full h-24',
}) => {
  const palette: Record<
    OutfitId,
    { main: string; accent: string; trim: string; dark?: string; tie?: string; luxury?: boolean }
  > = {
    simple: { main: '#5eead4', accent: '#ecfdf5', trim: '#ffffff' },
    dress_rose: { main: '#fb7185', accent: '#fff1f2', trim: '#ffe4e6' },
    dress_sunflower: { main: '#f59e0b', accent: '#fffbeb', trim: '#fef3c7' },
    dress_crimson: { main: '#e11d48', accent: '#ffe4e6', trim: '#fde68a' },
    dress_emerald: { main: '#10b981', accent: '#ecfdf5', trim: '#fde68a' },
    dress_pearl_anarkali: { main: '#fef3c7', accent: '#fdf2f8', trim: '#f472b6', luxury: true },
    dress_golden_saree: { main: '#f59e0b', accent: '#fef3c7', trim: '#fef08a', luxury: true },
    dress_bridal_red: { main: '#b91c1c', accent: '#fef2f2', trim: '#fbbf24', luxury: true },
    dress_midnight_gown: { main: '#312e81', accent: '#e0e7ff', trim: '#cbd5e1', luxury: true },
    stylish: { main: '#a855f7', accent: '#faf5ff', trim: '#f3e8ff' },
    luxury: { main: '#0ea5e9', accent: '#f0f9ff', trim: '#fde68a' },
    boy_suit_navy: { main: '#1d4ed8', dark: '#172554', tie: '#f59e0b', accent: '#dbeafe', trim: '#93c5fd' },
    boy_suit_charcoal: { main: '#334155', dark: '#0f172a', tie: '#94a3b8', accent: '#e2e8f0', trim: '#cbd5e1' },
    boy_suit_burgundy: { main: '#9f1239', dark: '#4c0519', tie: '#fde68a', accent: '#ffe4e6', trim: '#fda4af' },
    boy_suit_emerald: { main: '#15803d', dark: '#14532d', tie: '#b91c1c', accent: '#dcfce7', trim: '#86efac' },
    boy_kurta_gold: { main: '#d97706', dark: '#92400e', tie: '#fef08a', accent: '#fef3c7', trim: '#fde047', luxury: true },
    boy_sherwani_ivory: { main: '#f1f5f9', dark: '#b45309', tie: '#f59e0b', accent: '#fffbeb', trim: '#fbbf24', luxury: true },
  };
  const p = palette[outfitId] ?? palette.simple;
  const isBoyOutfit = outfitId.startsWith('boy_');
  return (
    <div className={`overflow-hidden rounded-xl border ${p.luxury ? 'border-amber-300 ring-1 ring-amber-200/70' : 'border-slate-200/80'} ${className}`}>
      {isBoyOutfit ? (
        <SuitIllustration
          mainColor={p.main}
          darkColor={p.dark ?? '#0f172a'}
          tieColor={p.tie ?? '#b91c1c'}
          accentColor={p.accent}
          luxury={p.luxury}
          gradId={outfitId}
        />
      ) : (
        <DressIllustration mainColor={p.main} accentColor={p.accent} trimColor={p.trim} luxury={p.luxury} gradId={outfitId} />
      )}
    </div>
  );
};

type ShoeKind = 'sneakers' | 'sandals' | 'heels' | 'boots' | 'jutti' | 'oxford' | 'loafer' | 'mojari';

const ShoeIllustration: React.FC<{
  mainColor: string;
  soleColor: string;
  bg: string;
  kind: ShoeKind;
  luxury?: boolean;
}> = ({ mainColor, soleColor, bg, kind, luxury = false }) => (
  <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
    <rect width="120" height="96" rx="10" fill={bg} />
    <ellipse cx="60" cy="78" rx="38" ry="5" fill="#0f172a" opacity="0.12" />
    {kind === 'heels' ? (
      <g>
        <path
          d="M28 38 L42 38 L66 64 L92 67 Q97 72 91 75 L58 75 L40 52 L34 75 L28 75 Z"
          fill={mainColor}
          stroke={luxury ? '#0ea5e9' : '#0f172a'}
          strokeOpacity={luxury ? 0.55 : 0.18}
          strokeWidth="1.4"
        />
        <rect x="28" y="73" width="6" height="4" fill={soleColor} />
        <path d="M59 73 L92 73" stroke={soleColor} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="80" cy="63" r={luxury ? 4 : 3} fill={luxury ? '#38bdf8' : '#fde047'} />
      </g>
    ) : kind === 'jutti' || kind === 'mojari' ? (
      <g>
        <path
          d={
            kind === 'mojari'
              ? 'M22 54 Q36 52 54 58 Q74 58 92 44 Q102 36 96 56 Q92 72 62 74 L24 73 Q18 64 22 54 Z'
              : 'M24 52 Q36 52 52 60 Q72 60 88 50 Q98 40 94 56 Q90 72 62 74 L26 73 Q20 64 24 52 Z'
          }
          fill={mainColor}
          stroke="#b45309"
          strokeWidth="1.6"
        />
        <path d="M26 70 Q60 73 91 66" stroke={soleColor} strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="48" cy="64" r="2.5" fill="#fffbeb" />
        <circle cx="58" cy="64" r="2.5" fill="#fffbeb" />
        <circle cx="68" cy="63" r="2.5" fill="#fffbeb" />
        <circle cx="78" cy="60" r="2.8" fill="#fef08a" />
      </g>
    ) : kind === 'oxford' ? (
      <g>
        <path
          d="M25 46 L46 43 L62 54 L90 58 Q96 63 92 70 L25 70 Z"
          fill={mainColor}
          stroke="#0f172a"
          strokeOpacity="0.22"
          strokeWidth="1.4"
        />
        <rect x="24" y="68" width="22" height="7" rx="2" fill={soleColor} />
        <rect x="44" y="68" width="49" height="5" rx="2" fill={soleColor} />
        <line x1="54" y1="49" x2="62" y2="47" stroke={soleColor} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="60" y1="53" x2="68" y2="51" stroke={soleColor} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M72 58 Q84 60 89 65" stroke="#fef3c7" strokeWidth="1.6" strokeOpacity="0.55" fill="none" />
      </g>
    ) : kind === 'loafer' ? (
      <g>
        <path
          d="M24 52 Q38 49 52 54 L90 59 Q96 64 92 71 L24 71 Z"
          fill={mainColor}
          stroke="#0f172a"
          strokeOpacity="0.2"
          strokeWidth="1.4"
        />
        <rect x="24" y="68" width="68" height="6" rx="3" fill={soleColor} />
        <rect x="52" y="54" width="16" height="5" rx="2" fill="#f59e0b" opacity="0.88" />
      </g>
    ) : kind === 'sandals' ? (
      <g>
        <rect x="24" y="65" width="72" height="8" rx="4" fill={soleColor} />
        <path d="M36 65 Q48 45 64 65" fill="none" stroke={mainColor} strokeWidth="6" strokeLinecap="round" />
        <path d="M58 65 Q74 48 86 65" fill="none" stroke={mainColor} strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="52" cy="54" r="3.5" fill="#fde047" />
      </g>
    ) : kind === 'boots' ? (
      <g>
        <path
          d="M34 22 L60 22 L62 52 L88 58 Q94 64 90 72 L30 72 L32 24 Z"
          fill={mainColor}
          stroke={luxury ? '#fbbf24' : '#0f172a'}
          strokeOpacity={luxury ? 0.65 : 0.2}
          strokeWidth="1.5"
        />
        <rect x="29" y="68" width="63" height="7" rx="3" fill={soleColor} />
        <line x1="40" y1="34" x2="54" y2="34" stroke={luxury ? '#fbbf24' : '#f8fafc'} strokeWidth="2" strokeLinecap="round" />
        <line x1="40" y1="44" x2="54" y2="44" stroke={luxury ? '#fbbf24' : '#f8fafc'} strokeWidth="2" strokeLinecap="round" />
      </g>
    ) : (
      <g>
        <path
          d="M28 40 L48 36 L66 52 L90 56 Q96 62 92 70 L28 70 Z"
          fill={mainColor}
          stroke="#0f172a"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <rect x="27" y="66" width="66" height="8" rx="4" fill={soleColor} />
        <line x1="56" y1="45" x2="64" y2="42" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="62" y1="50" x2="70" y2="47" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M36 52 L54 58" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      </g>
    )}
    {luxury && <SparkleDots color="#f59e0b" />}
  </svg>
);

type ShadeShape = 'aviator' | 'rose' | 'wayfarer' | 'sport' | 'visor' | 'round' | 'clubmaster';

const SunglassesIllustration: React.FC<{
  frameColor: string;
  lensColor: string;
  bg: string;
  shape: ShadeShape;
  luxury?: boolean;
}> = ({ frameColor, lensColor, bg, shape, luxury = false }) => (
  <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
    <rect width="120" height="96" rx="10" fill={bg} />
    <ellipse cx="60" cy="77" rx="38" ry="5" fill="#0f172a" opacity="0.1" />
    <line x1="16" y1="42" x2="26" y2="42" stroke={frameColor} strokeWidth="3.5" strokeLinecap="round" />
    <line x1="94" y1="42" x2="104" y2="42" stroke={frameColor} strokeWidth="3.5" strokeLinecap="round" />
    <path d="M52 40 Q60 36 68 40" fill="none" stroke={frameColor} strokeWidth="3" />
    {shape === 'visor' ? (
      <path d="M19 36 L101 36 L96 58 Q60 66 24 58 Z" fill={lensColor} stroke={frameColor} strokeWidth="3" />
    ) : shape === 'round' ? (
      <>
        <circle cx="38" cy="48" r="14.5" fill={lensColor} stroke={frameColor} strokeWidth="3.5" />
        <circle cx="82" cy="48" r="14.5" fill={lensColor} stroke={frameColor} strokeWidth="3.5" />
      </>
    ) : shape === 'clubmaster' ? (
      <>
        <rect x="23" y="37" width="31" height="22" rx="8" fill={lensColor} stroke={frameColor} strokeWidth="2.4" />
        <rect x="66" y="37" width="31" height="22" rx="8" fill={lensColor} stroke={frameColor} strokeWidth="2.4" />
        <path d="M21 40 Q38 32 56 39" stroke="#0f172a" strokeWidth="5.2" fill="none" strokeLinecap="round" />
        <path d="M64 39 Q82 32 99 40" stroke="#0f172a" strokeWidth="5.2" fill="none" strokeLinecap="round" />
      </>
    ) : shape === 'rose' ? (
      <>
        <ellipse cx="38" cy="48" rx="16" ry="13" fill={lensColor} stroke={frameColor} strokeWidth="3" />
        <ellipse cx="82" cy="48" rx="16" ry="13" fill={lensColor} stroke={frameColor} strokeWidth="3" />
      </>
    ) : shape === 'sport' ? (
      <>
        <polygon points="22,38 54,40 50,58 26,56" fill={lensColor} stroke={frameColor} strokeWidth="3" />
        <polygon points="66,40 98,38 94,56 70,58" fill={lensColor} stroke={frameColor} strokeWidth="3" />
      </>
    ) : shape === 'wayfarer' ? (
      <>
        <rect x="22" y="36" width="32" height="23" rx="6" fill={lensColor} stroke={frameColor} strokeWidth="3.5" />
        <rect x="66" y="36" width="32" height="23" rx="6" fill={lensColor} stroke={frameColor} strokeWidth="3.5" />
      </>
    ) : (
      <>
        <path d="M23 36 Q38 34 54 39 Q52 60 37 61 Q23 59 23 36 Z" fill={lensColor} stroke={frameColor} strokeWidth="2.8" />
        <path d="M66 39 Q82 34 97 36 Q97 59 83 61 Q68 60 66 39 Z" fill={lensColor} stroke={frameColor} strokeWidth="2.8" />
      </>
    )}
    <line x1="29" y1="42" x2="38" y2="53" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.48" strokeLinecap="round" />
    <line x1="73" y1="42" x2="82" y2="53" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.48" strokeLinecap="round" />
    {luxury && <SparkleDots color="#f59e0b" />}
  </svg>
);

export const ShoePhoto: React.FC<{ shoesId: ShoesId; className?: string }> = ({
  shoesId,
  className = 'w-full h-24',
}) => {
  const map: Record<
    Exclude<ShoesId, 'barefoot'>,
    { mainColor: string; soleColor: string; bg: string; kind: ShoeKind; luxury?: boolean }
  > = {
    shoes_sneakers: { mainColor: '#ffffff', soleColor: '#fb7185', bg: '#fff1f2', kind: 'sneakers' },
    shoes_sandals: { mainColor: '#d97706', soleColor: '#facc15', bg: '#fffbeb', kind: 'sandals' },
    shoes_heels: { mainColor: '#e11d48', soleColor: '#1e293b', bg: '#ffe4e6', kind: 'heels' },
    shoes_boots: { mainColor: '#7c2d12', soleColor: '#1e293b', bg: '#fef3c7', kind: 'boots' },
    shoes_gold_jutti: { mainColor: '#f59e0b', soleColor: '#b45309', bg: '#fffbeb', kind: 'jutti', luxury: true },
    shoes_diamond_heels: { mainColor: '#e0f2fe', soleColor: '#64748b', bg: '#f0f9ff', kind: 'heels', luxury: true },
    shoes_velvet_boots: { mainColor: '#1e1b4b', soleColor: '#fbbf24', bg: '#eef2ff', kind: 'boots', luxury: true },
    boy_shoes_oxfords: { mainColor: '#7c2d12', soleColor: '#291105', bg: '#fef3c7', kind: 'oxford' },
    boy_shoes_loafers: { mainColor: '#451a03', soleColor: '#1c1917', bg: '#fefce8', kind: 'loafer' },
    boy_shoes_sneakers: { mainColor: '#0f172a', soleColor: '#f8fafc', bg: '#e2e8f0', kind: 'sneakers' },
    boy_shoes_boots: { mainColor: '#57534e', soleColor: '#1c1917', bg: '#f5f5f4', kind: 'boots' },
    boy_shoes_royal_mojari: { mainColor: '#d97706', soleColor: '#92400e', bg: '#fffbeb', kind: 'mojari', luxury: true },
  };
  const cfg = shoesId === 'barefoot' ? map.shoes_sandals : map[shoesId];
  return (
    <div className={`overflow-hidden rounded-xl border ${cfg.luxury && shoesId !== 'barefoot' ? 'border-amber-300 ring-1 ring-amber-200/70' : 'border-slate-200/80'} ${className}`}>
      {shoesId === 'barefoot' ? (
        <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="96" rx="10" fill="#fef2f2" />
          <ellipse cx="47" cy="54" rx="11" ry="20" fill="#f3c5a2" />
          <ellipse cx="73" cy="54" rx="11" ry="20" fill="#f3c5a2" />
          <circle cx="42" cy="30" r="3" fill="#f3c5a2" />
          <circle cx="48" cy="29" r="3" fill="#f3c5a2" />
          <circle cx="53" cy="31" r="2.6" fill="#f3c5a2" />
          <circle cx="67" cy="31" r="2.6" fill="#f3c5a2" />
          <circle cx="72" cy="29" r="3" fill="#f3c5a2" />
          <circle cx="78" cy="30" r="3" fill="#f3c5a2" />
        </svg>
      ) : (
        <ShoeIllustration {...cfg} />
      )}
    </div>
  );
};

export const SunglassesPhoto: React.FC<{ shadesId: SunglassesId; className?: string }> = ({
  shadesId,
  className = 'w-full h-24',
}) => {
  const map: Record<
    Exclude<SunglassesId, 'none'>,
    { frameColor: string; lensColor: string; bg: string; shape: ShadeShape; luxury?: boolean }
  > = {
    shades_aviator: { frameColor: '#eab308', lensColor: '#1e293b', bg: '#fefce8', shape: 'aviator' },
    shades_rose: { frameColor: '#be185d', lensColor: '#f43f5e', bg: '#fff1f2', shape: 'rose' },
    shades_wayfarer: { frameColor: '#0f172a', lensColor: '#1e293b', bg: '#f1f5f9', shape: 'wayfarer' },
    shades_sport: { frameColor: '#0284c7', lensColor: '#38bdf8', bg: '#eff6ff', shape: 'sport' },
    shades_emerald_cat: { frameColor: '#eab308', lensColor: '#059669', bg: '#ecfdf5', shape: 'rose', luxury: true },
    shades_diamond_gold: { frameColor: '#f59e0b', lensColor: '#475569', bg: '#fffbeb', shape: 'aviator', luxury: true },
    shades_prism_visor: { frameColor: '#94a3b8', lensColor: '#7e22ce', bg: '#faf5ff', shape: 'visor', luxury: true },
    boy_shades_aviator: { frameColor: '#475569', lensColor: '#0f172a', bg: '#f1f5f9', shape: 'aviator' },
    boy_shades_round: { frameColor: '#78350f', lensColor: '#1e293b', bg: '#fefce8', shape: 'round' },
    boy_shades_clubmaster: { frameColor: '#b45309', lensColor: '#0f172a', bg: '#fffbeb', shape: 'clubmaster' },
    boy_shades_sport: { frameColor: '#1e293b', lensColor: '#059669', bg: '#ecfdf5', shape: 'sport' },
    boy_shades_gold_vip: { frameColor: '#eab308', lensColor: '#1d4ed8', bg: '#eff6ff', shape: 'aviator', luxury: true },
  };
  const cfg = shadesId === 'none' ? undefined : map[shadesId];
  return (
    <div className={`overflow-hidden rounded-xl border ${cfg?.luxury ? 'border-amber-300 ring-1 ring-amber-200/70' : 'border-slate-200/80'} ${className}`}>
      {shadesId === 'none' ? (
        <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="96" rx="10" fill="#f8fafc" />
          <circle cx="60" cy="48" r="22" fill="none" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 4" />
          <line x1="44" y1="32" x2="76" y2="64" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : (
        <SunglassesIllustration {...map[shadesId]} />
      )}
    </div>
  );
};

export const ShopItemPhoto: React.FC<{ itemId: ShopItemId; className?: string }> = ({
  itemId,
  className = 'w-full h-24',
}) => {
  const renderArt = () => {
    switch (itemId) {
      case 'vegetables':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#ecfdf5" />
            <ellipse cx="60" cy="83" rx="34" ry="5" fill="#0f172a" opacity="0.1" />
            {/* Wicker basket */}
            <path d="M26 52 L94 52 L84 80 L36 80 Z" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
            <path d="M30 61 L90 61 M33 70 L87 70" stroke="#92400e" strokeWidth="1.5" />
            {/* Broccoli & leafy greens */}
            <circle cx="44" cy="44" r="11" fill="#16a34a" />
            <circle cx="52" cy="39" r="9" fill="#22c55e" />
            {/* Tomato */}
            <circle cx="66" cy="46" r="10" fill="#ef4444" />
            <path d="M66 35 L63 39 M66 35 L69 39" stroke="#15803d" strokeWidth="2" />
            {/* Carrot */}
            <path d="M74 49 L92 34 L84 52 Z" fill="#f97316" />
            <path d="M89 36 L97 29" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
            {/* Eggplant */}
            <ellipse cx="48" cy="49" rx="7" ry="11" transform="rotate(-24 48 49)" fill="#7e22ce" />
          </svg>
        );
      case 'fruits':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fff7ed" />
            <ellipse cx="60" cy="83" rx="35" ry="5" fill="#0f172a" opacity="0.1" />
            {/* Ceramic fruit bowl */}
            <path d="M25 56 Q60 64 95 56 L84 79 Q60 85 36 79 Z" fill="#38bdf8" />
            {/* Mango */}
            <ellipse cx="46" cy="48" rx="11" ry="14" transform="rotate(-15 46 48)" fill="#f59e0b" />
            {/* Red Apple */}
            <circle cx="65" cy="46" r="12" fill="#ef4444" />
            <ellipse cx="61" cy="41" rx="3" ry="5" fill="#fca5a5" opacity="0.55" />
            <path d="M65 34 L67 27" stroke="#78350f" strokeWidth="2" />
            {/* Banana curve */}
            <path d="M73 51 Q88 45 92 31 Q85 52 69 57 Z" fill="#facc15" />
            {/* Grapes */}
            <circle cx="48" cy="54" r="4" fill="#9333ea" />
            <circle cx="54" cy="56" r="4" fill="#a855f7" />
            <circle cx="51" cy="50" r="4" fill="#7e22ce" />
          </svg>
        );
      case 'rice':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fefce8" />
            <ellipse cx="60" cy="84" rx="28" ry="5" fill="#0f172a" opacity="0.1" />
            {/* Rice burlap sack */}
            <path d="M36 26 Q60 22 84 26 L88 76 Q60 84 32 76 Z" fill="#fde68a" stroke="#b45309" strokeWidth="1.5" />
            <rect x="42" y="38" width="36" height="24" rx="5" fill="#ffffff" stroke="#d97706" strokeWidth="1" />
            <text x="60" y="53" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#b45309">BASMATI</text>
            {/* Rice bowl */}
            <path d="M68 62 L98 62 Q94 78 83 78 Q72 78 68 62 Z" fill="#ef4444" />
            <path d="M70 62 Q83 51 96 62 Z" fill="#ffffff" />
          </svg>
        );
      case 'flour':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fef3c7" />
            <ellipse cx="60" cy="84" rx="26" ry="5" fill="#0f172a" opacity="0.1" />
            <rect x="38" y="20" width="44" height="60" rx="8" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
            <path d="M38 30 L82 30" stroke="#f59e0b" strokeWidth="4" />
            <circle cx="60" cy="52" r="13" fill="#fde68a" />
            <path d="M60 42 L60 62 M54 47 L60 51 L66 47 M54 53 L60 57 L66 53" stroke="#b45309" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 'cooking_oil':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fffbeb" />
            <ellipse cx="60" cy="84" rx="22" ry="4" fill="#0f172a" opacity="0.1" />
            <rect x="52" y="13" width="16" height="8" rx="2" fill="#dc2626" />
            <path d="M53 21 L67 21 L76 38 L76 79 Q60 83 44 79 L44 38 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
            <rect x="49" y="45" width="22" height="19" rx="3" fill="#ffffff" />
            <circle cx="60" cy="54" r="6" fill="#f59e0b" />
          </svg>
        );
      case 'milk':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eff6ff" />
            <ellipse cx="60" cy="84" rx="24" ry="4" fill="#0f172a" opacity="0.1" />
            {/* Milk carton */}
            <path d="M38 30 L56 16 L74 30 L74 79 L38 79 Z" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.8" />
            <rect x="38" y="46" width="36" height="22" fill="#38bdf8" />
            <circle cx="56" cy="57" r="6" fill="#ffffff" />
            {/* Glass of milk */}
            <path d="M77 50 L93 50 L90 79 L80 79 Z" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.5" />
          </svg>
        );
      case 'eggs':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fefce8" />
            <ellipse cx="60" cy="82" rx="36" ry="5" fill="#0f172a" opacity="0.1" />
            <rect x="24" y="49" width="72" height="28" rx="6" fill="#d6d3d1" stroke="#a8a29e" strokeWidth="1.5" />
            {[36, 52, 68, 84].map((cx) => (
              <ellipse key={cx} cx={cx} cy="48" rx="8" ry="12" fill="#fde68a" stroke="#f59e0b" strokeWidth="1" />
            ))}
          </svg>
        );
      case 'bread':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fff7ed" />
            <ellipse cx="60" cy="82" rx="34" ry="5" fill="#0f172a" opacity="0.1" />
            <path d="M26 52 Q26 28 60 28 Q94 28 94 52 L92 76 L28 76 Z" fill="#d97706" />
            <path d="M38 40 L48 48 M56 38 L66 47 M73 40 L82 48" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
            {/* Bread slice */}
            <path d="M68 46 Q82 40 88 52 L86 78 L66 78 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          </svg>
        );
      case 'dress_rose':
        return <DressIllustration mainColor="#fb7185" accentColor="#fff1f2" trimColor="#ffe4e6" />;
      case 'dress_sunflower':
        return <DressIllustration mainColor="#f59e0b" accentColor="#fffbeb" trimColor="#fef3c7" />;
      case 'dress_crimson':
        return <DressIllustration mainColor="#e11d48" accentColor="#ffe4e6" trimColor="#fde68a" />;
      case 'dress_emerald':
        return <DressIllustration mainColor="#10b981" accentColor="#ecfdf5" trimColor="#fde68a" />;
      case 'dress_pearl_anarkali':
        return <DressIllustration mainColor="#fef3c7" accentColor="#fdf2f8" trimColor="#f472b6" luxury gradId="shop_pearl" />;
      case 'dress_golden_saree':
        return <DressIllustration mainColor="#f59e0b" accentColor="#fef3c7" trimColor="#fef08a" luxury gradId="shop_gold" />;
      case 'dress_bridal_red':
        return <DressIllustration mainColor="#b91c1c" accentColor="#fef2f2" trimColor="#fbbf24" luxury gradId="shop_bridal" />;
      case 'dress_midnight_gown':
        return <DressIllustration mainColor="#312e81" accentColor="#e0e7ff" trimColor="#cbd5e1" luxury gradId="shop_midnight" />;
      case 'boy_suit_navy':
        return <SuitIllustration mainColor="#1d4ed8" darkColor="#172554" tieColor="#f59e0b" accentColor="#dbeafe" gradId="shop_bnavy" />;
      case 'boy_suit_charcoal':
        return <SuitIllustration mainColor="#334155" darkColor="#0f172a" tieColor="#94a3b8" accentColor="#e2e8f0" gradId="shop_bchar" />;
      case 'boy_suit_burgundy':
        return <SuitIllustration mainColor="#9f1239" darkColor="#4c0519" tieColor="#fde68a" accentColor="#ffe4e6" gradId="shop_bburg" />;
      case 'boy_suit_emerald':
        return <SuitIllustration mainColor="#15803d" darkColor="#14532d" tieColor="#b91c1c" accentColor="#dcfce7" gradId="shop_bemer" />;
      case 'boy_kurta_gold':
        return <SuitIllustration mainColor="#d97706" darkColor="#92400e" tieColor="#fef08a" accentColor="#fef3c7" luxury gradId="shop_bkurta" />;
      case 'boy_sherwani_ivory':
        return <SuitIllustration mainColor="#f1f5f9" darkColor="#b45309" tieColor="#f59e0b" accentColor="#fffbeb" luxury gradId="shop_bsher" />;
      case 'better_clothes':
        return <DressIllustration mainColor="#a855f7" accentColor="#f0f9ff" trimColor="#38bdf8" />;
      case 'refrigerator':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f1f5f9" />
            <ellipse cx="60" cy="87" rx="26" ry="4" fill="#0f172a" opacity="0.12" />
            <rect x="38" y="11" width="44" height="74" rx="5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.8" />
            <line x1="60" y1="11" x2="60" y2="85" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="38" y1="60" x2="82" y2="60" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="55" y="25" width="3" height="22" rx="1.5" fill="#475569" />
            <rect x="62" y="25" width="3" height="22" rx="1.5" fill="#475569" />
            <rect x="43" y="22" width="9" height="14" rx="2" fill="#0f172a" />
            <circle cx="47.5" cy="29" r="2.2" fill="#38bdf8" />
          </svg>
        );
      case 'washing_machine':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eff6ff" />
            <rect x="33" y="13" width="54" height="72" rx="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.8" />
            <rect x="33" y="13" width="54" height="15" rx="4" fill="#e2e8f0" />
            <circle cx="72" cy="20" r="3" fill="#0ea5e9" />
            <rect x="39" y="18" width="14" height="5" rx="1.5" fill="#cbd5e1" />
            <circle cx="60" cy="54" r="19" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            <circle cx="60" cy="54" r="14" fill="#bae6fd" />
            <path d="M48 56 Q60 47 72 56 Q60 66 48 56 Z" fill="#38bdf8" opacity="0.65" />
          </svg>
        );
      case 'television':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eef2ff" />
            <rect x="18" y="17" width="84" height="52" rx="4" fill="#0f172a" />
            <rect x="22" y="21" width="76" height="44" rx="2" fill="#0284c7" />
            <circle cx="42" cy="40" r="9" fill="#facc15" opacity="0.85" />
            <path d="M22 57 L46 42 L65 55 L82 40 L98 57 L98 65 L22 65 Z" fill="#1e293b" opacity="0.45" />
            <rect x="55" y="69" width="10" height="9" fill="#334155" />
            <rect x="42" y="78" width="36" height="4" rx="2" fill="#475569" />
          </svg>
        );
      case 'vacuum_cleaner':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#ecfeff" />
            <ellipse cx="60" cy="84" rx="28" ry="4" fill="#0f172a" opacity="0.12" />
            <path d="M58 14 L58 68" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            <rect x="52" y="12" width="14" height="7" rx="3" fill="#0f172a" />
            <rect x="49" y="34" width="18" height="22" rx="5" fill="#06b6d4" opacity="0.85" stroke="#0891b2" strokeWidth="1.5" />
            <circle cx="48" cy="74" r="6" fill="#1e293b" />
            <rect x="40" y="72" width="38" height="10" rx="4" fill="#0891b2" />
          </svg>
        );
      case 'microwave':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f8fafc" />
            <rect x="20" y="24" width="80" height="48" rx="6" fill="#334155" />
            <rect x="26" y="30" width="50" height="36" rx="3" fill="#0f172a" />
            <rect x="34" y="45" width="34" height="14" rx="2" fill="#f59e0b" opacity="0.55" />
            <rect x="81" y="31" width="13" height="20" rx="2" fill="#0ea5e9" opacity="0.45" />
            <circle cx="87.5" cy="59" r="4" fill="#94a3b8" />
          </svg>
        );
      case 'digital_clock':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#ecfeff" />
            <rect x="14" y="24" width="92" height="48" rx="7" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
            <rect x="20" y="30" width="80" height="36" rx="4" fill="#020617" />
            <text
              x="54"
              y="52"
              textAnchor="middle"
              fill="#22d3ee"
              fontSize="20"
              fontWeight="bold"
              fontFamily="monospace"
            >
              10:45
            </text>
            <text
              x="89"
              y="45"
              textAnchor="middle"
              fill="#34d399"
              fontSize="9"
              fontWeight="bold"
              fontFamily="monospace"
            >
              38
            </text>
            <text
              x="89"
              y="56"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="7"
              fontWeight="bold"
              fontFamily="sans-serif"
            >
              AM
            </text>
            <rect x="28" y="59" width="64" height="3" rx="1.5" fill="#1e293b" />
            <rect x="28" y="59" width="44" height="3" rx="1.5" fill="#0ea5e9" />
          </svg>
        );
      case 'kitchen_appliances':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f1f5f9" />
            {/* Chimney hood */}
            <path d="M48 12 L72 12 L84 32 L36 32 Z" fill="#94a3b8" />
            {/* Granite counter & cabinets */}
            <rect x="18" y="46" width="84" height="36" rx="3" fill="#1e293b" />
            <rect x="18" y="46" width="84" height="7" fill="#cbd5e1" />
            <rect x="24" y="57" width="22" height="20" rx="2" fill="#475569" />
            <rect x="50" y="57" width="22" height="20" rx="2" fill="#475569" />
            <rect x="76" y="57" width="20" height="20" rx="2" fill="#334155" />
          </svg>
        );
      case 'sofa':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f0fdfa" />
            <ellipse cx="60" cy="82" rx="42" ry="5" fill="#0f172a" opacity="0.1" />
            <rect x="22" y="30" width="76" height="28" rx="8" fill="#0d9488" />
            <rect x="16" y="44" width="14" height="28" rx="5" fill="#0f766e" />
            <rect x="90" y="44" width="14" height="28" rx="5" fill="#0f766e" />
            <rect x="26" y="52" width="68" height="20" rx="4" fill="#14b8a6" />
            <rect x="26" y="72" width="5" height="9" fill="#78350f" />
            <rect x="89" y="72" width="5" height="9" fill="#78350f" />
          </svg>
        );
      case 'chairs_upgrade':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fff7ed" />
            <rect x="42" y="18" width="36" height="32" rx="6" fill="#e11d48" />
            <rect x="38" y="50" width="44" height="10" rx="4" fill="#be123c" />
            <rect x="42" y="60" width="5" height="22" fill="#78350f" />
            <rect x="73" y="60" width="5" height="22" fill="#78350f" />
          </svg>
        );
      case 'curtains':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fdf2f8" />
            <rect x="24" y="20" width="72" height="58" fill="#bae6fd" stroke="#78350f" strokeWidth="3" />
            <line x1="16" y1="16" x2="104" y2="16" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 18 L44 18 L36 80 L18 80 Z" fill="#ec4899" />
            <path d="M76 18 L98 18 L102 80 L84 80 Z" fill="#ec4899" />
          </svg>
        );
      case 'wardrobe':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fef3c7" />
            <rect x="32" y="12" width="56" height="72" rx="4" fill="#92400e" stroke="#78350f" strokeWidth="2" />
            <line x1="60" y1="12" x2="60" y2="84" stroke="#451a03" strokeWidth="2" />
            <rect x="37" y="20" width="18" height="44" rx="2" fill="#cbd5e1" />
            <circle cx="55" cy="48" r="2.2" fill="#facc15" />
            <circle cx="65" cy="48" r="2.2" fill="#facc15" />
          </svg>
        );
      case 'bed_upgrade':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f0fdf4" />
            <rect x="20" y="22" width="80" height="24" rx="5" fill="#78350f" />
            <rect x="30" y="34" width="26" height="14" rx="4" fill="#ffffff" />
            <rect x="64" y="34" width="26" height="14" rx="4" fill="#ffffff" />
            <rect x="18" y="46" width="84" height="28" rx="5" fill="#0d9488" />
            <rect x="18" y="66" width="84" height="12" rx="3" fill="#78350f" />
          </svg>
        );
      case 'dining_table_upgrade':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#f8fafc" />
            <ellipse cx="60" cy="46" rx="42" ry="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="34" y="54" width="7" height="24" fill="#475569" />
            <rect x="79" y="54" width="7" height="24" fill="#475569" />
            <circle cx="44" cy="44" r="5" fill="#facc15" />
            <circle cx="76" cy="44" r="5" fill="#facc15" />
          </svg>
        );
      case 'decorations':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fffbeb" />
            <line x1="60" y1="8" x2="60" y2="28" stroke="#b45309" strokeWidth="2.5" />
            <path d="M36 32 Q60 44 84 32" fill="none" stroke="#f59e0b" strokeWidth="3" />
            {[36, 50, 70, 84].map((lx) => (
              <circle key={lx} cx={lx} cy="28" r="5" fill="#fde047" />
            ))}
            <rect x="46" y="56" width="28" height="22" rx="2" fill="#38bdf8" stroke="#78350f" strokeWidth="3" />
          </svg>
        );
      case 'aquarium_fish':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#e0f2fe" />
            <rect x="20" y="18" width="80" height="58" rx="6" fill="#0284c7" stroke="#0f172a" strokeWidth="3" />
            <rect x="23" y="64" width="74" height="9" fill="#fde68a" />
            <path d="M35 66 Q32 52 38 42" stroke="#16a34a" strokeWidth="4" fill="none" strokeLinecap="round" />
            <ellipse cx="55" cy="42" rx="10" ry="6" fill="#f97316" />
            <polygon points="45,42 38,37 38,47" fill="#fb923c" />
            <ellipse cx="78" cy="52" rx="8" ry="5" fill="#facc15" />
            <polygon points="86,52 92,48 92,56" fill="#fde047" />
          </svg>
        );
      case 'cat':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fff7ed" />
            <polygon points="40,34 45,16 55,28" fill="#ea580c" />
            <polygon points="80,34 75,16 65,28" fill="#ea580c" />
            <circle cx="60" cy="44" r="20" fill="#f97316" />
            <circle cx="52" cy="42" r="3.5" fill="#0f172a" />
            <circle cx="68" cy="42" r="3.5" fill="#0f172a" />
            <polygon points="57,49 63,49 60,53" fill="#fda4af" />
            <ellipse cx="60" cy="72" rx="18" ry="12" fill="#ea580c" />
          </svg>
        );
      case 'dog':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fefce8" />
            <ellipse cx="38" cy="44" rx="7" ry="14" transform="rotate(14 38 44)" fill="#b45309" />
            <ellipse cx="82" cy="44" rx="7" ry="14" transform="rotate(-14 82 44)" fill="#b45309" />
            <circle cx="60" cy="43" r="19" fill="#f59e0b" />
            <circle cx="52" cy="40" r="3.5" fill="#0f172a" />
            <circle cx="68" cy="40" r="3.5" fill="#0f172a" />
            <ellipse cx="60" cy="48" rx="5" ry="3.5" fill="#1e293b" />
            <ellipse cx="60" cy="72" rx="18" ry="12" fill="#d97706" />
          </svg>
        );
      case 'pet_accessories':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fef2f2" />
            <rect x="44" y="24" width="12" height="52" fill="#d97706" />
            <rect x="26" y="70" width="48" height="10" rx="3" fill="#92400e" />
            <rect x="34" y="22" width="32" height="8" rx="3" fill="#fb7185" />
            <path d="M74 70 L98 70 L94 80 L78 80 Z" fill="#38bdf8" />
          </svg>
        );
      case 'smartphone':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eef2ff" />
            <rect x="42" y="13" width="36" height="70" rx="7" fill="#0f172a" />
            <rect x="45" y="18" width="30" height="58" rx="4" fill="#38bdf8" />
            <circle cx="60" cy="46" r="9" fill="#f43f5e" />
            <polygon points="58,42 58,50 65,46" fill="#ffffff" />
          </svg>
        );
      case 'ring_light':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fefce8" />
            <line x1="60" y1="52" x2="60" y2="82" stroke="#475569" strokeWidth="4" />
            <line x1="60" y1="74" x2="44" y2="85" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            <line x1="60" y1="74" x2="76" y2="85" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="34" r="19" fill="none" stroke="#fde047" strokeWidth="6" />
            <circle cx="60" cy="34" r="19" fill="none" stroke="#ffffff" strokeWidth="3" />
          </svg>
        );
      case 'car':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eff6ff" />
            <ellipse cx="60" cy="78" rx="44" ry="5" fill="#0f172a" opacity="0.14" />
            <path d="M22 52 L34 32 L80 32 L96 52 Z" fill="#2563eb" />
            <path d="M38 35 L76 35 L86 50 L32 50 Z" fill="#bae6fd" />
            <rect x="14" y="50" width="92" height="20" rx="7" fill="#1d4ed8" />
            <circle cx="34" cy="70" r="10" fill="#0f172a" />
            <circle cx="34" cy="70" r="5" fill="#cbd5e1" />
            <circle cx="86" cy="70" r="10" fill="#0f172a" />
            <circle cx="86" cy="70" r="5" fill="#cbd5e1" />
          </svg>
        );
      case 'shoes_sneakers':
        return <ShoeIllustration mainColor="#ffffff" soleColor="#fb7185" bg="#fff1f2" kind="sneakers" />;
      case 'shoes_sandals':
        return <ShoeIllustration mainColor="#d97706" soleColor="#facc15" bg="#fffbeb" kind="sandals" />;
      case 'shoes_heels':
        return <ShoeIllustration mainColor="#e11d48" soleColor="#1e293b" bg="#ffe4e6" kind="heels" />;
      case 'shoes_boots':
        return <ShoeIllustration mainColor="#7c2d12" soleColor="#1e293b" bg="#fef3c7" kind="boots" />;
      case 'shoes_gold_jutti':
        return <ShoeIllustration mainColor="#f59e0b" soleColor="#b45309" bg="#fffbeb" kind="jutti" luxury />;
      case 'shoes_diamond_heels':
        return <ShoeIllustration mainColor="#e0f2fe" soleColor="#64748b" bg="#f0f9ff" kind="heels" luxury />;
      case 'shoes_velvet_boots':
        return <ShoeIllustration mainColor="#1e1b4b" soleColor="#fbbf24" bg="#eef2ff" kind="boots" luxury />;
      case 'boy_shoes_oxfords':
        return <ShoeIllustration mainColor="#7c2d12" soleColor="#291105" bg="#fef3c7" kind="oxford" />;
      case 'boy_shoes_loafers':
        return <ShoeIllustration mainColor="#451a03" soleColor="#1c1917" bg="#fefce8" kind="loafer" />;
      case 'boy_shoes_sneakers':
        return <ShoeIllustration mainColor="#0f172a" soleColor="#f8fafc" bg="#e2e8f0" kind="sneakers" />;
      case 'boy_shoes_boots':
        return <ShoeIllustration mainColor="#57534e" soleColor="#1c1917" bg="#f5f5f4" kind="boots" />;
      case 'boy_shoes_royal_mojari':
        return <ShoeIllustration mainColor="#d97706" soleColor="#92400e" bg="#fffbeb" kind="mojari" luxury />;
      case 'shades_aviator':
        return <SunglassesIllustration frameColor="#eab308" lensColor="#1e293b" bg="#fefce8" shape="aviator" />;
      case 'shades_rose':
        return <SunglassesIllustration frameColor="#be185d" lensColor="#f43f5e" bg="#fff1f2" shape="rose" />;
      case 'shades_wayfarer':
        return <SunglassesIllustration frameColor="#0f172a" lensColor="#1e293b" bg="#f1f5f9" shape="wayfarer" />;
      case 'shades_sport':
        return <SunglassesIllustration frameColor="#0284c7" lensColor="#38bdf8" bg="#eff6ff" shape="sport" />;
      case 'shades_emerald_cat':
        return <SunglassesIllustration frameColor="#eab308" lensColor="#059669" bg="#ecfdf5" shape="rose" luxury />;
      case 'shades_diamond_gold':
        return <SunglassesIllustration frameColor="#f59e0b" lensColor="#475569" bg="#fffbeb" shape="aviator" luxury />;
      case 'shades_prism_visor':
        return <SunglassesIllustration frameColor="#94a3b8" lensColor="#7e22ce" bg="#faf5ff" shape="visor" luxury />;
      case 'boy_shades_aviator':
        return <SunglassesIllustration frameColor="#475569" lensColor="#0f172a" bg="#f1f5f9" shape="aviator" />;
      case 'boy_shades_round':
        return <SunglassesIllustration frameColor="#78350f" lensColor="#1e293b" bg="#fefce8" shape="round" />;
      case 'boy_shades_clubmaster':
        return <SunglassesIllustration frameColor="#b45309" lensColor="#0f172a" bg="#fffbeb" shape="clubmaster" />;
      case 'boy_shades_sport':
        return <SunglassesIllustration frameColor="#1e293b" lensColor="#059669" bg="#ecfdf5" shape="sport" />;
      case 'boy_shades_gold_vip':
        return <SunglassesIllustration frameColor="#eab308" lensColor="#1d4ed8" bg="#eff6ff" shape="aviator" luxury />;
      case 'tv_4k_oled':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#0f172a" />
            <rect x="10" y="13" width="100" height="58" rx="4" fill="#38bdf8" opacity="0.22" />
            <rect x="14" y="16" width="92" height="52" rx="3" fill="#020617" stroke="#eab308" strokeWidth="1.8" />
            <rect x="18" y="20" width="84" height="44" rx="2" fill="#1e1b4b" />
            <circle cx="44" cy="36" r="10" fill="#f59e0b" opacity="0.9" />
            <path d="M18 54 L46 38 L66 50 L84 32 L102 52 L102 64 L18 64 Z" fill="#0ea5e9" opacity="0.7" />
            <text x="60" y="34" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
              4K OLED
            </text>
            <rect x="28" y="73" width="64" height="7" rx="3" fill="#334155" stroke="#eab308" strokeWidth="1" />
            <rect x="4" y="24" width="6" height="46" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
            <rect x="110" y="24" width="6" height="46" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
            <SparkleDots color="#fde047" />
          </svg>
        );
      case 'espresso_bar':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fffbeb" />
            <rect x="24" y="18" width="72" height="60" rx="7" fill="#1e293b" stroke="#eab308" strokeWidth="2" />
            <rect x="30" y="24" width="60" height="16" rx="3" fill="#f59e0b" />
            <circle cx="42" cy="32" r="4" fill="#fef08a" />
            <circle cx="60" cy="32" r="4" fill="#fef08a" />
            <circle cx="78" cy="32" r="4" fill="#fef08a" />
            <rect x="34" y="45" width="52" height="28" rx="3" fill="#0f172a" />
            <rect x="44" y="59" width="12" height="12" rx="2" fill="#ffffff" />
            <rect x="64" y="59" width="12" height="12" rx="2" fill="#ffffff" />
            <rect x="46" y="48" width="8" height="9" fill="#94a3b8" />
            <rect x="66" y="48" width="8" height="9" fill="#94a3b8" />
            <SparkleDots color="#f59e0b" />
          </svg>
        );
      case 'sofa_royal_velvet':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#eff6ff" />
            <ellipse cx="60" cy="82" rx="44" ry="5" fill="#0f172a" opacity="0.14" />
            <rect x="20" y="28" width="80" height="30" rx="9" fill="#1e3a8a" stroke="#eab308" strokeWidth="1.6" />
            <rect x="14" y="42" width="15" height="30" rx="6" fill="#172554" stroke="#eab308" strokeWidth="1.4" />
            <rect x="91" y="42" width="15" height="30" rx="6" fill="#172554" stroke="#eab308" strokeWidth="1.4" />
            <rect x="25" y="50" width="70" height="22" rx="5" fill="#1d4ed8" />
            <rect x="34" y="38" width="16" height="13" rx="3" fill="#fde047" />
            <rect x="70" y="38" width="16" height="13" rx="3" fill="#f472b6" />
            <rect x="24" y="72" width="6" height="10" fill="#eab308" />
            <rect x="90" y="72" width="6" height="10" fill="#eab308" />
            <SparkleDots color="#eab308" />
          </svg>
        );
      case 'bed_royal_canopy':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fdf2f8" />
            <rect x="20" y="14" width="6" height="68" fill="#eab308" />
            <rect x="94" y="14" width="6" height="68" fill="#eab308" />
            <rect x="18" y="12" width="84" height="6" rx="2" fill="#f59e0b" />
            <path d="M26 18 Q60 32 94 18" fill="#fef3c7" stroke="#eab308" strokeWidth="1.5" />
            <rect x="24" y="38" width="72" height="18" rx="4" fill="#ffffff" />
            <rect x="30" y="41" width="24" height="12" rx="3" fill="#fde68a" />
            <rect x="66" y="41" width="24" height="12" rx="3" fill="#fde68a" />
            <rect x="20" y="54" width="80" height="22" rx="4" fill="#9f1239" stroke="#eab308" strokeWidth="1.5" />
            <SparkleDots color="#f59e0b" />
          </svg>
        );
      case 'dining_crystal_set':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#ecfdf5" />
            <ellipse cx="60" cy="48" rx="44" ry="15" fill="#065f46" stroke="#eab308" strokeWidth="2.5" />
            <rect x="34" y="58" width="8" height="24" fill="#eab308" />
            <rect x="78" y="58" width="8" height="24" fill="#eab308" />
            <circle cx="60" cy="44" r="7" fill="#fde047" />
            <circle cx="60" cy="44" r="3" fill="#f43f5e" />
            <circle cx="38" cy="48" r="5" fill="#ffffff" stroke="#eab308" strokeWidth="1.2" />
            <circle cx="82" cy="48" r="5" fill="#ffffff" stroke="#eab308" strokeWidth="1.2" />
            <SparkleDots color="#eab308" />
          </svg>
        );
      case 'fountain_chandelier':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#0f172a" />
            <line x1="60" y1="6" x2="60" y2="24" stroke="#eab308" strokeWidth="3" />
            <path d="M24 38 Q60 58 96 38" fill="none" stroke="#eab308" strokeWidth="3" />
            <path d="M34 52 Q60 72 86 52" fill="none" stroke="#fde047" strokeWidth="2.5" />
            {[24, 42, 60, 78, 96].map((cx) => (
              <circle key={cx} cx={cx} cy="34" r="5" fill="#fef08a" />
            ))}
            {[38, 52, 68, 82].map((cx) => (
              <polygon key={cx} points={`${cx},54 ${cx - 4},66 ${cx + 4},66`} fill="#e0f2fe" opacity="0.9" />
            ))}
            <circle cx="60" cy="75" r="6" fill="#38bdf8" />
            <SparkleDots color="#fde047" />
          </svg>
        );
      case 'cat_persian_white':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fdf2f8" />
            <ellipse cx="60" cy="74" rx="22" ry="13" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <polygon points="39,34 45,15 56,28" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <polygon points="81,34 75,15 64,28" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="60" cy="44" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
            <circle cx="51" cy="42" r="4.5" fill="#0284c7" />
            <circle cx="69" cy="42" r="4.5" fill="#0284c7" />
            <circle cx="50" cy="40" r="1.5" fill="#ffffff" />
            <circle cx="68" cy="40" r="1.5" fill="#ffffff" />
            <polygon points="57,49 63,49 60,53" fill="#f472b6" />
            {/* Cute pink bow collar */}
            <circle cx="60" cy="64" r="4" fill="#facc15" />
            <polygon points="48,60 58,64 48,68" fill="#ec4899" />
            <polygon points="72,60 62,64 72,68" fill="#ec4899" />
            <SparkleDots color="#f472b6" />
          </svg>
        );
      case 'dog_fluffy_pom':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#fffbeb" />
            <ellipse cx="60" cy="72" rx="23" ry="14" fill="#fde68a" stroke="#f59e0b" strokeWidth="1.4" />
            <circle cx="38" cy="44" r="9" fill="#f59e0b" />
            <circle cx="82" cy="44" r="9" fill="#f59e0b" />
            <circle cx="60" cy="43" r="22" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.4" />
            <circle cx="51" cy="40" r="4" fill="#0f172a" />
            <circle cx="69" cy="40" r="4" fill="#0f172a" />
            <circle cx="50" cy="38.5" r="1.4" fill="#ffffff" />
            <circle cx="68" cy="38.5" r="1.4" fill="#ffffff" />
            <ellipse cx="60" cy="48" rx="4.5" ry="3.2" fill="#1e293b" />
            <path d="M56 54 Q60 59 64 54" stroke="#f43f5e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <polygon points="48,62 58,66 48,70" fill="#fb7185" />
            <polygon points="72,62 62,66 72,70" fill="#fb7185" />
            <SparkleDots color="#f59e0b" />
          </svg>
        );
      case 'aquarium_reef_royal':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#1e1b4b" />
            <rect x="16" y="16" width="88" height="62" rx="6" fill="#0284c7" stroke="#eab308" strokeWidth="3" />
            <rect x="19" y="19" width="82" height="7" fill="#c084fc" opacity="0.85" />
            <rect x="20" y="65" width="80" height="9" fill="#fde68a" />
            <path d="M32 66 Q30 50 38 40" stroke="#f472b6" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M88 66 Q92 48 84 39" stroke="#2dd4bf" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="52" cy="42" rx="10" ry="6" fill="#facc15" />
            <polygon points="42,42 35,36 35,48" fill="#fde047" />
            <ellipse cx="72" cy="52" rx="9" ry="5" fill="#fb7185" />
            <polygon points="81,52 88,47 88,57" fill="#fda4af" />
            <SparkleDots color="#c084fc" />
          </svg>
        );
      case 'gaming_cinema_rig':
        return (
          <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
            <rect width="120" height="96" rx="10" fill="#0f172a" />
            <line x1="60" y1="50" x2="60" y2="82" stroke="#eab308" strokeWidth="4" />
            <line x1="60" y1="74" x2="40" y2="86" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
            <line x1="60" y1="74" x2="80" y2="86" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="34" r="20" fill="none" stroke="#c084fc" strokeWidth="6" />
            <circle cx="60" cy="34" r="14" fill="none" stroke="#fde047" strokeWidth="2.5" />
            <rect x="16" y="24" width="14" height="32" rx="3" fill="#38bdf8" stroke="#eab308" strokeWidth="1.5" />
            <rect x="90" y="24" width="14" height="32" rx="3" fill="#f472b6" stroke="#eab308" strokeWidth="1.5" />
            <SparkleDots color="#fde047" />
          </svg>
        );
    }
  };

  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200/80 ${className}`}>
      {renderArt()}
    </div>
  );
};
