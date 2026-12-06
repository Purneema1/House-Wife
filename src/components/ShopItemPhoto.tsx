import React from 'react';
import { OutfitId, ShopItemId } from '../game/types';

interface DressIllustrationProps {
  mainColor: string;
  accentColor: string;
  trimColor?: string;
}

const DressIllustration: React.FC<DressIllustrationProps> = ({
  mainColor,
  accentColor,
  trimColor = '#ffffff',
}) => (
  <svg viewBox="0 0 120 96" className="w-full h-full" aria-hidden="true">
    <defs>
      <linearGradient id={`bg-${mainColor.replace('#', '')}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={accentColor} />
        <stop offset="100%" stopColor="#ffffff" />
      </linearGradient>
    </defs>
    <rect width="120" height="96" rx="10" fill={`url(#bg-${mainColor.replace('#', '')})`} />
    <ellipse cx="60" cy="86" rx="28" ry="4" fill="#0f172a" opacity="0.12" />
    {/* Brass hanger */}
    <path d="M60 11 C60 6 66 6 66 10 C66 13 60 14 60 16" fill="none" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M41 26 L60 16 L79 26" fill="none" stroke="#d97706" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Sleeveless bodice */}
    <path d="M46 25 L52 24 L56 30 L64 30 L68 24 L74 25 L71 45 L49 45 Z" fill={mainColor} stroke="#0f172a" strokeOpacity="0.18" strokeWidth="1" />
    {/* Belt / waist ribbon */}
    <rect x="48.5" y="44" width="23" height="4" rx="2" fill={trimColor} opacity="0.88" />
    {/* Pleated flared skirt */}
    <path d="M49 48 L71 48 L84 82 Q60 87 36 82 Z" fill={mainColor} stroke="#0f172a" strokeOpacity="0.16" strokeWidth="1" />
    {/* Soft pleat lines */}
    <path d="M54 48 L47 82 M60 48 L60 84 M66 48 L73 82" stroke="#0f172a" strokeOpacity="0.14" strokeWidth="1.2" />
    {/* Subtle sheen & hem embroidery */}
    <path d="M41 77 Q60 82 79 77" fill="none" stroke={trimColor} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.9" />
  </svg>
);

export const OutfitPhoto: React.FC<{ outfitId: OutfitId; className?: string }> = ({
  outfitId,
  className = 'w-full h-24',
}) => {
  const palette: Record<OutfitId, { main: string; accent: string; trim: string }> = {
    simple: { main: '#5eead4', accent: '#ecfdf5', trim: '#ffffff' },
    dress_rose: { main: '#fb7185', accent: '#fff1f2', trim: '#ffe4e6' },
    dress_sunflower: { main: '#f59e0b', accent: '#fffbeb', trim: '#fef3c7' },
    dress_crimson: { main: '#e11d48', accent: '#ffe4e6', trim: '#fde68a' },
    dress_emerald: { main: '#10b981', accent: '#ecfdf5', trim: '#fde68a' },
    stylish: { main: '#a855f7', accent: '#faf5ff', trim: '#f3e8ff' },
    luxury: { main: '#0ea5e9', accent: '#f0f9ff', trim: '#fde68a' },
  };
  const p = palette[outfitId] ?? palette.simple;
  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200/80 ${className}`}>
      <DressIllustration mainColor={p.main} accentColor={p.accent} trimColor={p.trim} />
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
    }
  };

  return (
    <div className={`overflow-hidden rounded-xl border border-slate-200/80 ${className}`}>
      {renderArt()}
    </div>
  );
};
