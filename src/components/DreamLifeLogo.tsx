import React, { useId, useRef, useState } from 'react';

interface DreamLifeLogoProps {
  /** Subtle interactive pointer tilt on the Title Screen */
  interactive?: boolean;
  /** Compact variant for Loading Screen */
  compact?: boolean;
  className?: string;
}

const DREAM_EXTRUSION_LAYERS = [
  { dy: 11, color: '#05081a', strokeWidth: 26 },
  { dy: 10, color: '#08102d', strokeWidth: 25 },
  { dy: 9, color: '#0b1844', strokeWidth: 24 },
  { dy: 8, color: '#10225e', strokeWidth: 23 },
  { dy: 7, color: '#162d78', strokeWidth: 22 },
  { dy: 6, color: '#1d3a94', strokeWidth: 21 },
  { dy: 5, color: '#2448b0', strokeWidth: 20 },
  { dy: 4, color: '#0284c7', strokeWidth: 19 },
  { dy: 2.5, color: '#38bdf8', strokeWidth: 16 },
];

const LIFE_EXTRUSION_LAYERS = [
  { dy: 16, color: '#1c0802', strokeWidth: 32 },
  { dy: 14.5, color: '#2a0d03', strokeWidth: 31 },
  { dy: 13, color: '#3b1204', strokeWidth: 30 },
  { dy: 11.5, color: '#4f1805', strokeWidth: 29 },
  { dy: 10, color: '#642006', strokeWidth: 28 },
  { dy: 8.5, color: '#7c2808', strokeWidth: 27 },
  { dy: 7, color: '#963209', strokeWidth: 26 },
  { dy: 5.5, color: '#b44309', strokeWidth: 25 },
  { dy: 4, color: '#d97706', strokeWidth: 23 },
  { dy: 2.5, color: '#f59e0b', strokeWidth: 19 },
];

export const DreamLifeLogo: React.FC<DreamLifeLogoProps> = ({
  interactive = false,
  compact = false,
  className = '',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const id = (name: string) => `dl_${uid}_${name}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    setTilt({
      rx: Math.max(-9, Math.min(9, -ny * 8)),
      ry: Math.max(-10, Math.min(10, nx * 9)),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const tiltStyle: React.CSSProperties = interactive
    ? {
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(0)`
          : undefined,
        transition: tilt.active
          ? 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
      }
    : {};

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative select-none ${interactive ? 'pointer-events-auto cursor-default' : 'pointer-events-none'} ${className}`}
      style={{ perspective: '950px' }}
    >
      <div
        className={`title-logo-3d-wrap ${compact ? 'title-logo-3d-subtle' : 'title-logo-3d-float'}`}
        style={tiltStyle}
      >
        <svg
          viewBox="0 0 680 310"
          className="w-full h-auto overflow-visible drop-shadow-[0_14px_20px_rgba(15,23,42,0.48)]"
          role="img"
          aria-label="Dream Life"
        >
          <defs>
            {/* Outer warm aura behind crest */}
            <radialGradient id={id('halo')} cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#fb923c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>

            {/* Royal violet-indigo sculpted shield face */}
            <linearGradient id={id('shieldFace')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7e22ce" />
              <stop offset="32%" stopColor="#4c1d95" />
              <stop offset="72%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#14092b" />
            </linearGradient>

            {/* Deep inner shield gloss */}
            <linearGradient id={id('shieldGloss')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Brushed metallic gold trim */}
            <linearGradient id={id('goldTrim')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffef2" />
              <stop offset="18%" stopColor="#fef08a" />
              <stop offset="48%" stopColor="#f59e0b" />
              <stop offset="76%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>

            {/* Side folded 3D ribbon wings */}
            <linearGradient id={id('ribbonWingL')} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#be123c" />
              <stop offset="100%" stopColor="#6b0723" />
            </linearGradient>
            <linearGradient id={id('ribbonWingR')} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#be123c" />
              <stop offset="100%" stopColor="#6b0723" />
            </linearGradient>

            {/* 3D Roof gradient for crown house emblem */}
            <linearGradient id={id('roofGrad')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="42%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>

            {/* Coral heart crest */}
            <linearGradient id={id('heartGrad')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="45%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#9f1239" />
            </linearGradient>

            {/* Top word "DREAM" glossy ivory-sky metallic face */}
            <linearGradient id={id('dreamFace')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="34%" stopColor="#f0f9ff" />
              <stop offset="68%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>

            {/* Bottom word "LIFE" hyper-lustrous liquid gold face */}
            <linearGradient id={id('lifeFace')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffef5" />
              <stop offset="20%" stopColor="#fef08a" />
              <stop offset="49%" stopColor="#facc15" />
              <stop offset="76%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>

            {/* Specular gloss highlight for letter tops */}
            <linearGradient id={id('topGlint')} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Diagonal moving shine gradient */}
            <linearGradient id={id('sheenGrad')} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="45%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.82" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Sweeping arched paths for both words */}
            <path id={id('dreamPath')} d="M 96 150 Q 340 108 584 150" />
            <path id={id('lifePath')} d="M 64 242 Q 340 278 616 242" />

            {/* Curved shield plaque silhouette */}
            <path
              id={id('shieldShape')}
              d="M 92 104 Q 340 54 588 104 Q 610 110 604 134 L 584 226 Q 578 250 554 256 Q 340 302 126 256 Q 102 250 96 226 L 76 134 Q 70 110 92 104 Z"
            />

            {/* Clip inner shield for gloss & sunburst */}
            <clipPath id={id('shieldClip')}>
              <use href={`#${id('shieldShape')}`} />
            </clipPath>

            {/* Text mask for sweeping light sheen across both 3D words */}
            <mask id={id('lettersMask')}>
              <rect x="0" y="0" width="680" height="310" fill="black" />
              <text
                fontFamily="'Outfit', system-ui, sans-serif"
                fontWeight="900"
                fontSize="82"
                letterSpacing="7"
                fill="white"
              >
                <textPath href={`#${id('dreamPath')}`} startOffset="50%" textAnchor="middle">
                  DREAM
                </textPath>
              </text>
              <text
                fontFamily="'Outfit', system-ui, sans-serif"
                fontWeight="900"
                fontSize="138"
                letterSpacing="8"
                fill="white"
              >
                <textPath href={`#${id('lifePath')}`} startOffset="50%" textAnchor="middle">
                  LIFE
                </textPath>
              </text>
            </mask>
          </defs>

          {/* Soft golden radiant halo separating emblem from bright clouds */}
          <ellipse cx="340" cy="172" rx="318" ry="132" fill={`url(#${id('halo')})`} />

          {/* Sweeping 3D folded crimson-rose side ribbon tails */}
          <g>
            {/* Left Ribbon Tail */}
            <g transform="translate(0, 5)">
              <path
                d="M 110 162 L 16 142 L 46 196 L 14 242 L 116 228 Z"
                fill="#450a1b"
                stroke="#2a0510"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
            <path
              d="M 110 162 L 16 142 L 46 196 L 14 242 L 116 228 Z"
              fill={`url(#${id('ribbonWingL')})`}
              stroke={`url(#${id('goldTrim')})`}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M 102 174 L 30 158 L 48 194" fill="none" stroke="#fff1f2" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />

            {/* Right Ribbon Tail */}
            <g transform="translate(0, 5)">
              <path
                d="M 570 162 L 664 142 L 634 196 L 666 242 L 564 228 Z"
                fill="#450a1b"
                stroke="#2a0510"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
            <path
              d="M 570 162 L 664 142 L 634 196 L 666 242 L 564 228 Z"
              fill={`url(#${id('ribbonWingR')})`}
              stroke={`url(#${id('goldTrim')})`}
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path d="M 578 174 L 650 158 L 632 194" fill="none" stroke="#fff1f2" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* 3D Extruded Shield Base (deep floating thickness) */}
          {[14, 11, 8, 5, 2.5].map((dy, idx) => (
            <use
              key={dy}
              href={`#${id('shieldShape')}`}
              transform={`translate(0, ${dy})`}
              fill={idx === 0 ? '#0d041c' : idx === 1 ? '#170830' : idx === 2 ? '#3b1506' : idx === 3 ? '#78350f' : '#b45309'}
              stroke={idx === 0 ? '#090314' : idx === 1 ? '#1b0738' : '#451a03'}
              strokeWidth="12"
              strokeLinejoin="round"
            />
          ))}

          {/* Main Sculpted Royal Shield Face + Metallic Gold Bevel */}
          <use
            href={`#${id('shieldShape')}`}
            fill={`url(#${id('shieldFace')})`}
            stroke={`url(#${id('goldTrim')})`}
            strokeWidth="11"
            strokeLinejoin="round"
          />
          <use
            href={`#${id('shieldShape')}`}
            fill="none"
            stroke="#451a03"
            strokeWidth="2.5"
            transform="scale(0.955, 0.925) translate(16, 13)"
            strokeOpacity="0.55"
          />

          {/* Clipped Inner Sunburst Rays + Top Gloss Reflection */}
          <g clipPath={`url(#${id('shieldClip')})`}>
            <g opacity="0.13" fill="#fde047">
              <polygon points="340,180 120,30 185,20" />
              <polygon points="340,180 245,15 305,15" />
              <polygon points="340,180 375,15 435,15" />
              <polygon points="340,180 495,20 560,30" />
              <polygon points="340,180 40,145 55,95" />
              <polygon points="340,180 625,95 640,145" />
            </g>
            {/* Top glossy dome reflection inside shield */}
            <ellipse
              cx="340"
              cy="104"
              rx="258"
              ry="70"
              fill={`url(#${id('shieldGloss')})`}
            />
          </g>

          {/* Subtle golden accent rivets on shield corners */}
          {[
            { cx: 102, cy: 122 },
            { cx: 578, cy: 122 },
            { cx: 120, cy: 234 },
            { cx: 560, cy: 234 },
          ].map((rv) => (
            <g key={`${rv.cx}-${rv.cy}`}>
              <circle cx={rv.cx} cy={rv.cy + 1.5} r="5.5" fill="#451a03" opacity="0.7" />
              <circle cx={rv.cx} cy={rv.cy} r="5" fill={`url(#${id('goldTrim')})`} stroke="#78350f" strokeWidth="1.2" />
              <circle cx={rv.cx - 1.5} cy={rv.cy - 1.5} r="1.6" fill="#fffef5" />
            </g>
          ))}

          {/* 3D Crowned Dream House + Glowing Heart Peak Emblem */}
          <g transform="translate(340, 62)">
            {/* Golden side crown wings flanking the house crest */}
            <path
              d="M -48 16 Q -84 2 -118 18 Q -88 22 -58 28 Z"
              fill={`url(#${id('goldTrim')})`}
              stroke="#78350f"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M 48 16 Q 84 2 118 18 Q 88 22 58 28 Z"
              fill={`url(#${id('goldTrim')})`}
              stroke="#78350f"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* House 3D backing extrusion */}
            <path
              d="M -38 2 L 0 -30 L 38 2 L 30 2 L 30 28 L -30 28 L -30 2 Z"
              transform="translate(0, 5)"
              fill="#2a0a02"
              stroke="#2a0a02"
              strokeWidth="8"
              strokeLinejoin="round"
            />
            {/* Cottage walls */}
            <path
              d="M -29 0 L 0 -24 L 29 0 L 29 26 L -29 26 Z"
              fill="#fffbeb"
              stroke="#78350f"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Chunky 3D Pitched Gold/Terracotta Roof */}
            <path
              d="M -44 6 L 0 -34 L 44 6 L 34 15 L 0 -17 L -34 15 Z"
              fill={`url(#${id('roofGrad')})`}
              stroke="#78350f"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Roof specular ridge highlight */}
            <path
              d="M -33 2 L 0 -27 L 33 2"
              fill="none"
              stroke="#fffef2"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
            {/* Glowing Arched Window / Heart */}
            <path
              d="M 0 19 C -14 10 -15 -3 -6 -4 C -2 -4 0 -1 0 1 C 0 -1 2 -4 6 -4 C 15 -3 14 10 0 19 Z"
              fill={`url(#${id('heartGrad')})`}
              stroke="#4c0519"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <ellipse cx="-5" cy="1" rx="2.5" ry="1.4" transform="rotate(-24 -5 1)" fill="#ffe4e6" opacity="0.85" />
          </g>

          {/* 3D EXTRUDED "DREAM" — Stepped Royal Sapphire Depth */}
          {DREAM_EXTRUSION_LAYERS.map((layer) => (
            <text
              key={`d-${layer.dy}`}
              transform={`translate(0, ${layer.dy})`}
              fontFamily="'Outfit', system-ui, sans-serif"
              fontWeight="900"
              fontSize="82"
              letterSpacing="7"
              fill={layer.color}
              stroke={layer.color}
              strokeWidth={layer.strokeWidth}
              strokeLinejoin="round"
            >
              <textPath href={`#${id('dreamPath')}`} startOffset="50%" textAnchor="middle">
                DREAM
              </textPath>
            </text>
          ))}

          {/* Main Glossy 3D "DREAM" Front Face */}
          <text
            fontFamily="'Outfit', system-ui, sans-serif"
            fontWeight="900"
            fontSize="82"
            letterSpacing="7"
            fill={`url(#${id('dreamFace')})`}
            stroke="#0f172a"
            strokeWidth="11"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            <textPath href={`#${id('dreamPath')}`} startOffset="50%" textAnchor="middle">
              DREAM
            </textPath>
          </text>
          {/* Inner glossy white rim glint on "DREAM" */}
          <text
            transform="translate(0, -1.2)"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontWeight="900"
            fontSize="82"
            letterSpacing="7"
            fill="none"
            stroke={`url(#${id('topGlint')})`}
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <textPath href={`#${id('dreamPath')}`} startOffset="50%" textAnchor="middle">
              DREAM
            </textPath>
          </text>

          {/* 3D EXTRUDED "LIFE" — Deep 10-Layer Cast Gold/Bronze/Espresso Depth */}
          {LIFE_EXTRUSION_LAYERS.map((layer) => (
            <text
              key={`l-${layer.dy}`}
              transform={`translate(0, ${layer.dy})`}
              fontFamily="'Outfit', system-ui, sans-serif"
              fontWeight="900"
              fontSize="138"
              letterSpacing="8"
              fill={layer.color}
              stroke={layer.color}
              strokeWidth={layer.strokeWidth}
              strokeLinejoin="round"
            >
              <textPath href={`#${id('lifePath')}`} startOffset="50%" textAnchor="middle">
                LIFE
              </textPath>
            </text>
          ))}

          {/* Main Hyper-Lustrous Liquid Gold "LIFE" Front Face */}
          <text
            fontFamily="'Outfit', system-ui, sans-serif"
            fontWeight="900"
            fontSize="138"
            letterSpacing="8"
            fill={`url(#${id('lifeFace')})`}
            stroke="#451a03"
            strokeWidth="14"
            strokeLinejoin="round"
            paintOrder="stroke fill"
          >
            <textPath href={`#${id('lifePath')}`} startOffset="50%" textAnchor="middle">
              LIFE
            </textPath>
          </text>
          {/* Crisp top bevel glint on "LIFE" */}
          <text
            transform="translate(0, -1.8)"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontWeight="900"
            fontSize="138"
            letterSpacing="8"
            fill="none"
            stroke={`url(#${id('topGlint')})`}
            strokeWidth="2.8"
            strokeLinejoin="round"
          >
            <textPath href={`#${id('lifePath')}`} startOffset="50%" textAnchor="middle">
              LIFE
            </textPath>
          </text>

          {/* Animated Diagonal Metallic Sheen Sweeping Across Both 3D Words */}
          <g mask={`url(#${id('lettersMask')})`} className="pointer-events-none">
            <rect
              x="-160"
              y="0"
              width="120"
              height="310"
              fill={`url(#${id('sheenGrad')})`}
              className="title-logo-sheen-bar"
            />
          </g>

          {/* Crisp 4-Point Diamond Star Glints */}
          <g className="title-glint-a">
            <path
              d="M 134 92 L 138 106 L 152 110 L 138 114 L 134 128 L 130 114 L 116 110 L 130 106 Z"
              fill="#fffef5"
              stroke="#fde047"
              strokeWidth="1.2"
            />
          </g>
          <g className="title-glint-b">
            <path
              d="M 556 176 L 560 190 L 574 194 L 560 198 L 556 212 L 552 198 L 538 194 L 552 190 Z"
              fill="#fffef5"
              stroke="#fde047"
              strokeWidth="1.2"
            />
          </g>
          <g className="title-glint-c">
            <path
              d="M 484 68 L 487 77 L 496 80 L 487 83 L 484 92 L 481 83 L 472 80 L 481 77 Z"
              fill="#e0f2fe"
              stroke="#7dd3fc"
              strokeWidth="1"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
