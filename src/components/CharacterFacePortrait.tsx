import React from 'react';
import { CharacterPresetDef } from '../game/characterPresets';

interface CharacterFacePortraitProps {
  preset: CharacterPresetDef;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterFacePortraitProps['size']>, string> = {
  xs: 'w-9 h-9 rounded-xl',
  sm: 'w-12 h-12 rounded-2xl',
  md: 'w-16 h-16 rounded-2xl',
  lg: 'w-20 h-20 rounded-3xl',
};

/**
 * Detailed animated-style SVG portrait synced with each character's 3D face,
 * bowler hat (boys), wavy hair, skin tone, eyes, lips, bowtie, waistcoat,
 * bindi, bow, jhumka, glasses, and beard.
 */
export const CharacterFacePortrait: React.FC<CharacterFacePortraitProps> = ({
  preset,
  size = 'md',
  className = '',
}) => {
  const uid = `cfp_${preset.id}`;
  const isGirl = preset.gender === 'girl';
  const tieHex = preset.swatchAccent;

  return (
    <div
      className={`relative overflow-hidden border border-black/10 shadow-sm shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: isGirl
          ? `radial-gradient(circle at 30% 22%, ${preset.swatchTop} 0%, ${preset.swatchAccent} 110%)`
          : preset.id === 'boy_aarav'
            ? `radial-gradient(circle at 48% 22%, #38bdf8 0%, #1d4ed8 58%, #0f172a 115%)`
            : preset.id === 'boy_rohan'
              ? `radial-gradient(circle at 48% 22%, #fbbf24 0%, #7f1d1d 58%, #2a0a10 115%)`
              : `radial-gradient(circle at 50% 25%, #f59e0b 0%, #92400e 58%, #3b1c0a 115%)`,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full block"
        aria-label={`${preset.name} portrait`}
      >
        <defs>
          <linearGradient id={`${uid}_hair`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={preset.swatchHairHighlight} />
            <stop offset="48%" stopColor={preset.swatchHair} />
            <stop offset="100%" stopColor={preset.swatchHair} />
          </linearGradient>
          <radialGradient id={`${uid}_skin`} cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
            <stop offset="100%" stopColor={preset.swatchSkin} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}_iris`} cx="45%" cy="38%" r="58%">
            <stop offset="0%" stopColor={preset.swatchEye} />
            <stop offset="72%" stopColor={preset.swatchEye} />
            <stop offset="100%" stopColor="#0d1f0d" />
          </radialGradient>
        </defs>

        {/* Soft glow behind head */}
        <circle cx="50" cy="48" r="38" fill="#ffffff" opacity="0.16" />

        {/* Back hair silhouettes */}
        {isGirl && preset.hairStyle === 'wavy_bob' && (
          <path
            d="M17 44 C13 66, 14 78, 24 81 L76 81 C86 78, 87 66, 83 44 C82 20, 69 11, 50 11 C31 11, 18 20, 17 44 Z"
            fill={`url(#${uid}_hair)`}
          />
        )}
        {isGirl && preset.hairStyle === 'bow_pony' && (
          <>
            <path
              d="M72 32 C92 34, 96 60, 86 79 C79 75, 76 58, 72 45 Z"
              fill={`url(#${uid}_hair)`}
            />
            <path
              d="M28 32 C8 34, 4 60, 14 79 C21 75, 24 58, 28 45 Z"
              fill={`url(#${uid}_hair)`}
            />
            <path
              d="M20 46 C18 20, 32 10, 50 10 C68 10, 82 20, 80 46 L76 66 L24 66 Z"
              fill={`url(#${uid}_hair)`}
            />
          </>
        )}
        {isGirl && preset.hairStyle === 'royal_bun' && (
          <>
            <circle cx="50" cy="14" r="13.5" fill={`url(#${uid}_hair)`} />
            {/* White jasmine gajra floral garland around royal bun */}
            <circle
              cx="50"
              cy="14"
              r="14.8"
              fill="none"
              stroke="#fffbeb"
              strokeWidth="3.2"
              strokeDasharray="2.8 2.6"
              strokeLinecap="round"
            />
            <circle
              cx="50"
              cy="14"
              r="16.2"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.2"
              opacity="0.9"
            />
            <path
              d="M21 48 C19 23, 33 14, 50 14 C67 14, 81 23, 79 48 L75 72 L25 72 Z"
              fill={`url(#${uid}_hair)`}
            />
          </>
        )}
        {!isGirl && (
          <>
            {/* Classic gentleman bowler hat back brim */}
            <ellipse cx="50" cy="28" rx="34" ry="11" fill={preset.swatchTop} stroke="rgba(0,0,0,0.28)" strokeWidth="1" />
            {/* Hair peeking warmly around ears */}
            <path
              d="M19 46 C18 24, 32 16, 50 16 C68 16, 82 24, 81 46 L76 58 L24 58 Z"
              fill={`url(#${uid}_hair)`}
            />
          </>
        )}

        {/* Shoulders / Collar / Outfit */}
        {isGirl ? (
          <>
            <path
              d="M16 102 C18 82, 34 75, 50 75 C66 75, 82 82, 84 102 Z"
              fill={preset.swatchTop}
              stroke="rgba(15,23,42,0.12)"
              strokeWidth="1.5"
            />
            {preset.hasRoyalCrown && (
              <path
                d="M36 77 Q50 88 64 77"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}
          </>
        ) : (
          <>
            {/* Cream pinstriped shirt base */}
            <path
              d="M16 102 C18 82, 34 75, 50 75 C66 75, 82 82, 84 102 Z"
              fill="#faf2e1"
              stroke="rgba(15,23,42,0.12)"
              strokeWidth="1.2"
            />
            {/* Vertical subtle pinstripes on shirt */}
            <g stroke="rgba(85,108,52,0.25)" strokeWidth="1">
              <line x1="28" y1="82" x2="26" y2="100" />
              <line x1="34" y1="79" x2="33" y2="100" />
              <line x1="66" y1="79" x2="67" y2="100" />
              <line x1="72" y1="82" x2="74" y2="100" />
            </g>
            {/* Tailored waistcoat flaps */}
            <path d="M29 79 L46 98 L40 102 L22 102 Z" fill={preset.swatchTop} />
            <path d="M71 79 L54 98 L60 102 L78 102 Z" fill={preset.swatchTop} />
            {/* Gold silk pocket square for Aarav */}
            {preset.hasHatFeather && (
              <path d="M29 92 L33 87 L37 92 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="0.6" />
            )}
            {/* Crisp white collar points */}
            <path d="M40 75 L50 84 L44 86 L37 78 Z" fill="#fffaf0" />
            <path d="M60 75 L50 84 L56 86 L63 78 Z" fill="#fffaf0" />
            {/* Short red/gold tie tail */}
            <path d="M47.2 82 L52.8 82 L54 96 L50 101 L46 96 Z" fill={tieHex} />
            {/* Cute plump crimson/gold bowtie */}
            <g transform="translate(50,82)">
              <path d="M-2 -1.5 L-11 -5.2 L-11 4.8 L-2 1.8 Z" fill={tieHex} />
              <path d="M2 -1.5 L11 -5.2 L11 4.8 L2 1.8 Z" fill={tieHex} />
              <rect x="-2.8" y="-3" width="5.6" height="6" rx="1.6" fill={tieHex} stroke="rgba(0,0,0,0.22)" strokeWidth="0.6" />
            </g>
          </>
        )}

        {/* Neck */}
        <rect x="42" y="65" width="16" height="15" rx="6" fill={preset.swatchSkin} />
        <path d="M42 68 Q50 74 58 68 L58 72 Q50 77 42 72 Z" fill="rgba(120,60,30,0.18)" />

        {/* Ears */}
        <ellipse cx="23.5" cy="49.5" rx="5.5" ry="7.6" fill={preset.swatchSkin} />
        <ellipse cx="24.2" cy="49.5" rx="2.7" ry="4.4" fill="rgba(210,115,90,0.35)" />
        <ellipse cx="76.5" cy="49.5" rx="5.5" ry="7.6" fill={preset.swatchSkin} />
        <ellipse cx="75.8" cy="49.5" rx="2.7" ry="4.4" fill="rgba(210,115,90,0.35)" />

        {/* Double-tier dangling gold jhumka earrings (Sita) */}
        {preset.hasJhumka && (
          <>
            {[22, 78].map((jx) => (
              <g key={jx} transform={`translate(${jx},56)`}>
                <circle cx="0" cy="0" r="2.2" fill="#fbbf24" />
                <path d="M-3 6 L0 1.5 L3 6 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="0.5" />
                <path d="M-4.6 11.5 L0 5.5 L4.6 11.5 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="0.6" />
                <circle cx="-3.2" cy="12.7" r="1.2" fill="#fef3c7" />
                <circle cx="0" cy="13.2" r="1.2" fill="#fef3c7" />
                <circle cx="3.2" cy="12.7" r="1.2" fill="#fef3c7" />
              </g>
            ))}
          </>
        )}

        {/* Face Base */}
        <path
          d="M26 44 C26 24, 36 18, 50 18 C64 18, 74 24, 74 44 C74 61, 63 72, 50 72 C37 72, 26 61, 26 44 Z"
          fill={preset.swatchSkin}
        />
        <path
          d="M26 44 C26 24, 36 18, 50 18 C64 18, 74 24, 74 44 C74 61, 63 72, 50 72 C37 72, 26 61, 26 44 Z"
          fill={`url(#${uid}_skin)`}
        />

        {/* Rosy Cheek Blush */}
        <ellipse cx="34" cy="54.5" rx="6.5" ry="4" fill={preset.blushHex} opacity="0.44" />
        <ellipse cx="66" cy="54.5" rx="6.5" ry="4" fill={preset.blushHex} opacity="0.44" />

        {/* Bindi (Purnima / Sita) */}
        {preset.hasBindi && (
          <circle
            cx="50"
            cy="35.5"
            r={preset.hasBindi === 'crimson' ? 2.6 : 1.7}
            fill={preset.hasBindi === 'crimson' ? '#dc2626' : '#f43f5e'}
            stroke={preset.hasBindi === 'crimson' ? '#fde047' : 'none'}
            strokeWidth={preset.hasBindi === 'crimson' ? 0.6 : 0}
          />
        )}

        {/* Eyebrows */}
        <path
          d="M31.5 39 Q38.5 34.5 45.2 38"
          fill="none"
          stroke={preset.swatchHair}
          strokeWidth={isGirl ? 2.1 : 3.1}
          strokeLinecap="round"
        />
        <path
          d="M54.8 38 Q61.5 34.5 68.5 39"
          fill="none"
          stroke={preset.swatchHair}
          strokeWidth={isGirl ? 2.1 : 3.1}
          strokeLinecap="round"
        />

        {/* Detailed Sparkling Eyes */}
        {[38.5, 61.5].map((cx, idx) => (
          <g key={idx}>
            <ellipse cx={cx} cy="46.5" rx="6.9" ry="7.3" fill="#ffffff" />
            <circle cx={cx + (idx === 0 ? 0.4 : -0.4)} cy="47.2" r="5.0" fill={`url(#${uid}_iris)`} />
            <circle cx={cx + (idx === 0 ? 0.4 : -0.4)} cy="47.2" r="2.2" fill="#0d0a06" />
            <circle cx={cx - 1.5} cy="44.8" r="1.75" fill="#ffffff" />
            <circle cx={cx + 2.0} cy="49.5" r="0.85" fill="#ffffff" opacity="0.9" />
            <path
              d={`M${cx - 7.1} 45.2 Q${cx} 37.8 ${cx + 7.1} 45.2`}
              fill="none"
              stroke="#1f120b"
              strokeWidth={isGirl ? 2.1 : 1.7}
              strokeLinecap="round"
            />
            {isGirl && (
              <>
                <line
                  x1={idx === 0 ? cx - 6.8 : cx + 6.8}
                  y1="44.2"
                  x2={idx === 0 ? cx - 9.2 : cx + 9.2}
                  y2="41.8"
                  stroke="#1f120b"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <line
                  x1={idx === 0 ? cx - 5.4 : cx + 5.4}
                  y1="41.6"
                  x2={idx === 0 ? cx - 7.6 : cx + 7.6}
                  y2="39.2"
                  stroke="#1f120b"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        ))}

        {/* Gold-rim Executive Glasses (Rohan) */}
        {preset.hasGlasses && (
          <g fill="rgba(224,242,254,0.18)" stroke="#f59e0b" strokeWidth="1.9">
            <rect x="29.5" y="39.8" width="17.5" height="13.5" rx="4.2" />
            <rect x="53" y="39.8" width="17.5" height="13.5" rx="4.2" />
            <line x1="47" y1="45.8" x2="53" y2="45.8" />
            <line x1="25" y1="44.5" x2="29.5" y2="45.2" strokeWidth="1.5" />
            <line x1="70.5" y1="45.2" x2="75" y2="44.5" strokeWidth="1.5" />
          </g>
        )}

        {/* Cute Rosy Button Nose (+ delicate golden nath stud for Sita) */}
        <ellipse cx="50" cy="53.6" rx="3.4" ry="2.3" fill={preset.blushHex} opacity="0.52" />
        <path
          d="M47.8 54.4 Q50 56.2 52.2 54.4"
          fill="none"
          stroke="rgba(165,86,62,0.48)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {preset.hasRoyalCrown && (
          <circle cx="46.6" cy="54.2" r="1.15" fill="#fbbf24" stroke="#b45309" strokeWidth="0.4" />
        )}

        {/* Goatee / Beard (Rohan) */}
        {preset.hasGoatee && (
          <path
            d="M41 64.5 Q50 73.5 59 64.5 Q54 68 50 67.5 Q46 68 41 64.5 Z"
            fill={preset.swatchHair}
            opacity="0.92"
          />
        )}

        {/* Warm Friendly Smile */}
        {isGirl ? (
          <>
            <path d="M42.5 60.2 Q50 66.2 57.5 60.2 Q50 62.4 42.5 60.2 Z" fill={preset.swatchLip} />
            <path d="M42 60 Q50 65 58 60" fill="none" stroke="rgba(110,40,38,0.5)" strokeWidth="1" strokeLinecap="round" />
          </>
        ) : (
          <path
            d="M42 61.5 Q51.5 66.2 59.2 59.6"
            fill="none"
            stroke="#8a4434"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        )}

        {/* Front Hair + Classic Gentleman Bowler Hat (Boys) */}
        {isGirl && preset.hairStyle === 'wavy_bob' && (
          <>
            <path
              d="M23 39 C26 20, 40 13, 52 13 C68 13, 79 22, 77 41 C72 28, 63 23, 53 27 C42 21, 31 27, 23 39 Z"
              fill={`url(#${uid}_hair)`}
            />
            <path d="M23 41 C20 55, 22 68, 28 73 C25 60, 26 50, 28 42 Z" fill={`url(#${uid}_hair)`} />
            <path d="M77 41 C80 55, 78 68, 72 73 C75 60, 74 50, 72 42 Z" fill={`url(#${uid}_hair)`} />
          </>
        )}
        {isGirl && preset.hairStyle === 'bow_pony' && (
          <>
            <path
              d="M23 38 C26 19, 39 13, 50 13 C61 13, 74 19, 77 38 C68 25, 58 23, 50 28 C42 23, 32 25, 23 38 Z"
              fill={`url(#${uid}_hair)`}
            />
            <path
              d="M26 28 Q50 14 74 28"
              fill="none"
              stroke={preset.swatchTop}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <g transform="translate(70,22) rotate(18)">
              <ellipse cx="-6.5" cy="0" rx="6.5" ry="4.4" fill={preset.swatchAccent} />
              <ellipse cx="6.5" cy="0" rx="6.5" ry="4.4" fill={preset.swatchTop} />
              <circle cx="0" cy="0" r="2.8" fill="#ffffff" />
            </g>
          </>
        )}
        {isGirl && preset.hairStyle === 'royal_bun' && (
          <>
            <path
              d="M24 37 C27 19, 41 14, 50 14 C59 14, 73 19, 76 37 C66 26, 56 23, 50 27 C44 23, 34 26, 24 37 Z"
              fill={`url(#${uid}_hair)`}
            />
            {/* Ornate 5-point royal golden tiara with ruby jewel & pearl tips */}
            <path
              d="M30 27 L35 19 L41 25 L50 14 L59 25 L65 19 L70 27 Q50 22 30 27 Z"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="21" r="2.7" fill="#e11d48" stroke="#fef08a" strokeWidth="0.6" />
            <circle cx="35" cy="19" r="1.3" fill="#fffbeb" />
            <circle cx="65" cy="19" r="1.3" fill="#fffbeb" />
          </>
        )}
        {!isGirl && (
          <>
            {/* Swept Wavy S-Curl Hair peeking right beneath the bowler hat */}
            <path
              d="M23 36 C25 22, 36 17, 50 17 C64 17, 75 22, 77 36 C71 29, 63 32, 54 27 C45 31, 35 28, 23 36 Z"
              fill={`url(#${uid}_hair)`}
            />
            <path
              d="M28 26 Q42 33 58 24 Q67 28 73 24"
              fill="none"
              stroke={preset.swatchHairHighlight}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.75"
            />
            {/* Olive / Royal Navy / Burgundy Felt Bowler Hat Crown + Band + Rolled Brim */}
            <path
              d="M25 21 C25 6, 36 2, 50 2 C64 2, 75 6, 75 21 Z"
              fill={preset.swatchTop}
              stroke="rgba(0,0,0,0.22)"
              strokeWidth="0.9"
            />
            <path
              d="M26 17 Q50 14 74 17 L75 20.5 Q50 17.5 25 20.5 Z"
              fill="rgba(0,0,0,0.24)"
            />
            {/* Curved Gold & Sky-Teal Feather Plume on Aarav's navy bowler hat */}
            {preset.hasHatFeather && (
              <g>
                <path
                  d="M26 18 C17 12, 13 6, 11 2 C17 4, 23 8, 28 16 Z"
                  fill="#fbbf24"
                  stroke="#b45309"
                  strokeWidth="0.7"
                />
                <path
                  d="M17 9 C13 6, 11 3, 10 1 C14 2, 18 5, 20 8 Z"
                  fill="#38bdf8"
                />
              </g>
            )}
            <path
              d="M16 24 C24 17, 76 17, 84 24 C84 26.8, 76 28, 69 25.5 C57 21.5, 43 21.5, 31 25.5 C24 28, 16 26.8, 16 24 Z"
              fill={preset.swatchTop}
              stroke="rgba(0,0,0,0.25)"
              strokeWidth="0.9"
            />
          </>
        )}

        {/* Hair / Hat highlight */}
        <path
          d={isGirl ? 'M36 21 Q48 16 61 21' : 'M35 8 Q50 4 65 8'}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.0"
          strokeLinecap="round"
          opacity="0.24"
        />
      </svg>
    </div>
  );
};
