import React, { useId } from 'react';

export type DiamondTone = 'prism' | 'pink' | 'emerald' | 'sapphire' | 'gold';

interface RealDiamondIconProps {
  className?: string;
  sparkle?: boolean;
  tone?: DiamondTone;
}

const TONE_PALETTES: Record<
  DiamondTone,
  {
    table: [string, string, string];
    crownLeft: [string, string];
    crownRight: [string, string];
    pavLeft: [string, string, string];
    pavCenter: [string, string, string];
    pavRight: [string, string, string];
    rim: string;
    glintA: string;
    glintB: string;
    star: string;
  }
> = {
  // Vibrant colorful prism diamond (cyan, magenta, violet, sapphire, gold glint)
  prism: {
    table: ['#fff7ed', '#f5d0fe', '#67e8f9'],
    crownLeft: ['#06b6d4', '#f472b6'],
    crownRight: ['#c084fc', '#facc15'],
    pavLeft: ['#22d3ee', '#0284c7', '#4338ca'],
    pavCenter: ['#f472b6', '#a855f7', '#2563eb'],
    pavRight: ['#fb7185', '#c026d3', '#581c87'],
    rim: '#fef08a',
    glintA: '#67e8f9',
    glintB: '#f9a8d4',
    star: '#fde047',
  },
  pink: {
    table: ['#fff1f2', '#fbcfe8', '#f9a8d4'],
    crownLeft: ['#fb7185', '#fde047'],
    crownRight: ['#e879f9', '#f43f5e'],
    pavLeft: ['#f472b6', '#db2777', '#831843'],
    pavCenter: ['#fda4af', '#ec4899', '#9d174d'],
    pavRight: ['#e879f9', '#a21caf', '#581c87'],
    rim: '#fce7f3',
    glintA: '#fbcfe8',
    glintB: '#f0abfc',
    star: '#fef08a',
  },
  emerald: {
    table: ['#ecfdf5', '#a7f3d0', '#5eead4'],
    crownLeft: ['#34d399', '#bef264'],
    crownRight: ['#2dd4bf', '#10b981'],
    pavLeft: ['#2dd4bf', '#059669', '#064e3b'],
    pavCenter: ['#6ee7b7', '#10b981', '#047857'],
    pavRight: ['#4ade80', '#0d9488', '#115e59'],
    rim: '#d1fae5',
    glintA: '#99f6e4',
    glintB: '#bbf7d0',
    star: '#fef08a',
  },
  sapphire: {
    table: ['#eff6ff', '#bae6fd', '#c4b5fd'],
    crownLeft: ['#38bdf8', '#a5f3fc'],
    crownRight: ['#818cf8', '#3b82f6'],
    pavLeft: ['#38bdf8', '#0284c7', '#1e3a8a'],
    pavCenter: ['#60a5fa', '#2563eb', '#1d4ed8'],
    pavRight: ['#a78bfa', '#6366f1', '#312e81'],
    rim: '#e0f2fe',
    glintA: '#bae6fd',
    glintB: '#c4b5fd',
    star: '#ffffff',
  },
  gold: {
    table: ['#fffbeb', '#fef08a', '#fdba74'],
    crownLeft: ['#fde047', '#fef9c3'],
    crownRight: ['#fb923c', '#facc15'],
    pavLeft: ['#facc15', '#d97706', '#78350f'],
    pavCenter: ['#fde047', '#f59e0b', '#b45309'],
    pavRight: ['#fb923c', '#ea580c', '#7c2d12'],
    rim: '#fef9c3',
    glintA: '#fef08a',
    glintB: '#fed7aa',
    star: '#ffffff',
  },
};

/**
 * Colorful faceted brilliant-cut diamond SVG designed to stay crisp
 * and strictly inside its viewBox from 12px HUD badges to large pack showcases.
 */
export const RealDiamondIcon: React.FC<RealDiamondIconProps> = ({
  className = 'w-4 h-4',
  sparkle = false,
  tone = 'prism',
}) => {
  const uid = useId().replace(/:/g, '');
  const p = TONE_PALETTES[tone];
  const tableGrad = `rd-table-${uid}`;
  const crownLeft = `rd-cl-${uid}`;
  const crownRight = `rd-cr-${uid}`;
  const pavCenter = `rd-pc-${uid}`;
  const pavLeft = `rd-pl-${uid}`;
  const pavRight = `rd-pr-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 inline-block select-none ${className}`}
    >
      <defs>
        <linearGradient id={tableGrad} x1="9" y1="6" x2="23" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.table[0]} />
          <stop offset="50%" stopColor={p.table[1]} />
          <stop offset="100%" stopColor={p.table[2]} />
        </linearGradient>
        <linearGradient id={crownLeft} x1="3" y1="12" x2="11" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.crownLeft[0]} />
          <stop offset="100%" stopColor={p.crownLeft[1]} />
        </linearGradient>
        <linearGradient id={crownRight} x1="21" y1="6" x2="29" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.crownRight[0]} />
          <stop offset="100%" stopColor={p.crownRight[1]} />
        </linearGradient>
        <linearGradient id={pavCenter} x1="16" y1="12" x2="16" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.pavCenter[0]} />
          <stop offset="48%" stopColor={p.pavCenter[1]} />
          <stop offset="100%" stopColor={p.pavCenter[2]} />
        </linearGradient>
        <linearGradient id={pavLeft} x1="3" y1="12" x2="16" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.pavLeft[0]} />
          <stop offset="55%" stopColor={p.pavLeft[1]} />
          <stop offset="100%" stopColor={p.pavLeft[2]} />
        </linearGradient>
        <linearGradient id={pavRight} x1="29" y1="12" x2="16" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.pavRight[0]} />
          <stop offset="52%" stopColor={p.pavRight[1]} />
          <stop offset="100%" stopColor={p.pavRight[2]} />
        </linearGradient>
      </defs>

      {/* Outer jewel depth shadow */}
      <polygon
        points="8.5,5.6 23.5,5.6 29.5,12.2 16,28.4 2.5,12.2"
        fill="#0f172a"
        fillOpacity="0.28"
      />

      {/* Crown (top facets) */}
      <polygon points="9,6 23,6 21,12.2 11,12.2" fill={`url(#${tableGrad})`} />
      <polygon points="9,6 11,12.2 3,12.2" fill={`url(#${crownLeft})`} />
      <polygon points="23,6 29,12.2 21,12.2" fill={`url(#${crownRight})`} />
      {/* Inner kite shimmer */}
      <polygon points="9,6 16,6 11,12.2" fill="#ffffff" fillOpacity="0.52" />
      <polygon points="16,6 23,6 21,12.2" fill={p.glintB} fillOpacity="0.4" />
      <polygon points="16,6 21,12.2 11,12.2" fill="#ffffff" fillOpacity="0.34" />

      {/* Pavilion (lower facets) */}
      <polygon points="3,12.2 11,12.2 16,27.6" fill={`url(#${pavLeft})`} />
      <polygon points="11,12.2 21,12.2 16,27.6" fill={`url(#${pavCenter})`} />
      <polygon points="21,12.2 29,12.2 16,27.6" fill={`url(#${pavRight})`} />

      {/* Crisp colorful facet glints */}
      <polygon points="7,12.2 11,12.2 16,27.6" fill={p.glintA} fillOpacity="0.38" />
      <polygon points="16,12.2 21,12.2 16,27.6" fill={p.glintB} fillOpacity="0.34" />
      <polygon points="11,12.2 16,12.2 16,22.2" fill="#ffffff" fillOpacity="0.42" />

      {/* Crisp metallic bevel highlights */}
      <polyline
        points="3,12.2 9,6 23,6 29,12.2 16,27.6 3,12.2"
        stroke={p.rim}
        strokeOpacity="0.95"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
      <line x1="3" y1="12.2" x2="29" y2="12.2" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="0.65" />
      <line x1="9" y1="6" x2="11" y2="12.2" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.55" />
      <line x1="23" y1="6" x2="21" y2="12.2" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="0.55" />
      <line x1="11" y1="12.2" x2="16" y2="27.6" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="0.55" />
      <line x1="21" y1="12.2" x2="16" y2="27.6" stroke="#fdf4ff" strokeOpacity="0.72" strokeWidth="0.55" />

      {/* Top specular flash */}
      <ellipse
        cx="12.2"
        cy="8.6"
        rx="2.1"
        ry="0.85"
        transform="rotate(-18 12.2 8.6)"
        fill="#ffffff"
        fillOpacity="0.95"
      />

      {sparkle && (
        <>
          <path
            d="M25.6 2.8L26.2 4.7L28.1 5.3L26.2 5.9L25.6 7.8L25 5.9L23.1 5.3L25 4.7Z"
            fill={p.star}
          />
          <path
            d="M5.4 4.2L5.9 5.5L7.2 6L5.9 6.5L5.4 7.8L4.9 6.5L3.6 6L4.9 5.5Z"
            fill="#ffffff"
          />
        </>
      )}
    </svg>
  );
};

interface RealDiamondClusterProps {
  tier: 1 | 2 | 3 | 4;
  className?: string;
}

/**
 * Multi-color diamond cluster scaled by pack tier.
 * Every gem is absolutely positioned inside an overflow-hidden frame so nothing ever clips outside.
 */
export const RealDiamondCluster: React.FC<RealDiamondClusterProps> = ({
  tier,
  className = 'w-12 h-12',
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-fuchsia-950 border border-fuchsia-300/40 shadow-inner shrink-0 ${className}`}
    >
      {/* Soft colorful inner glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(244,114,182,0.28),rgba(56,189,248,0.12)_50%,transparent_78%)]" />

      {tier === 1 && (
        <RealDiamondIcon
          tone="prism"
          sparkle
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8"
        />
      )}

      {tier === 2 && (
        <>
          <RealDiamondIcon
            tone="sapphire"
            className="absolute left-1 bottom-1.5 w-6 h-6 -rotate-12"
          />
          <RealDiamondIcon
            tone="pink"
            sparkle
            className="absolute right-1 top-1.5 w-7 h-7 rotate-12"
          />
        </>
      )}

      {tier === 3 && (
        <>
          <RealDiamondIcon
            tone="emerald"
            className="absolute left-0.5 bottom-1 w-5 h-5 -rotate-12"
          />
          <RealDiamondIcon
            tone="pink"
            className="absolute right-0.5 bottom-1 w-5 h-5 rotate-12"
          />
          <RealDiamondIcon
            tone="prism"
            sparkle
            className="absolute left-1/2 top-1 -translate-x-1/2 w-7 h-7"
          />
        </>
      )}

      {tier === 4 && (
        <>
          <RealDiamondIcon
            tone="emerald"
            className="absolute left-0.5 bottom-1 w-4 h-4 -rotate-12"
          />
          <RealDiamondIcon
            tone="sapphire"
            className="absolute right-0.5 bottom-1 w-4 h-4 rotate-12"
          />
          <RealDiamondIcon
            tone="gold"
            className="absolute left-1.5 top-1 w-4 h-4 -rotate-6"
          />
          <RealDiamondIcon
            tone="pink"
            className="absolute right-1.5 top-1 w-4 h-4 rotate-6"
          />
          <RealDiamondIcon
            tone="prism"
            sparkle
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[46%] w-7 h-7"
          />
        </>
      )}
    </div>
  );
};
