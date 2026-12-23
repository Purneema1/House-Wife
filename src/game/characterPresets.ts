import { PlayableCharacterId } from './types';

export type CharacterGender = 'girl' | 'boy';

export type CharacterHairStyle =
  | 'wavy_bob'
  | 'bow_pony'
  | 'royal_bun'
  | 'tousled_spiky'
  | 'sporty_cap'
  | 'sleek_executive';

export interface CharacterPresetDef {
  id: PlayableCharacterId;
  name: string;
  gender: CharacterGender;
  roleTag: string;
  description: string;
  faceTraits: string[];
  hairStyle: CharacterHairStyle;
  hairHex: number;
  hairHighlightHex: number;
  skinHex: number;
  eyeColorHex: number;
  browColorHex: number;
  lipColorHex: number;
  outfitHex: number;
  hoodieHex: number;
  accentHex: number;
  blushHex: string;
  swatchTop: string;
  swatchHair: string;
  swatchHairHighlight: string;
  swatchSkin: string;
  swatchEye: string;
  swatchLip: string;
  swatchAccent: string;
  hasBindi?: 'rose' | 'crimson';
  hasHairBow?: boolean;
  hasJhumka?: boolean;
  hasRoyalCrown?: boolean;
  hasCap?: boolean;
  hasHatFeather?: boolean;
  hasGlasses?: boolean;
  hasMustache?: boolean;
  hasGoatee?: boolean;
  /** Gentleman bowler hat & bowtie tint for Boy rigs */
  tieHex?: number;
  shoeHex?: number;
  /** Default opposite-gender partner who goes to the office when you play this character */
  defaultOfficePartner: PlayableCharacterId;
}

export const CHARACTER_PRESETS: CharacterPresetDef[] = [
  {
    id: 'girl_purnima',
    name: 'Purnima',
    gender: 'girl',
    roleTag: 'Classic Heroine',
    description: 'Warm chestnut wavy bob, luminous amber eyes & signature rose-mint style.',
    faceTraits: ['Amber Eyes', 'Wavy Bob', 'Rose Bindi', 'Warm Peach'],
    hairStyle: 'wavy_bob',
    hairHex: 0x492d1e,
    hairHighlightHex: 0x8a5b3e,
    skinHex: 0xfad7c0,
    eyeColorHex: 0xb85f14,
    browColorHex: 0x4b2c1a,
    lipColorHex: 0xe8798a,
    outfitHex: 0x7ae2b2,
    hoodieHex: 0x7ae2b2,
    accentHex: 0xfb7185,
    blushHex: '#f27662',
    swatchTop: '#7ae2b2',
    swatchHair: '#492d1e',
    swatchHairHighlight: '#8a5b3e',
    swatchSkin: '#fad7c0',
    swatchEye: '#c86818',
    swatchLip: '#e8798a',
    swatchAccent: '#fb7185',
    hasBindi: 'rose',
    defaultOfficePartner: 'boy_umesh',
  },
  {
    id: 'girl_aarya',
    name: 'Aarya',
    gender: 'girl',
    roleTag: 'Sky Fashionista',
    description: 'Dark espresso hair with sky-blue bow headband, sparkling blue eyes & rosy gloss.',
    faceTraits: ['Blue Eyes', 'Ribbon Bow', 'Fair Glow', 'Pink Gloss'],
    hairStyle: 'bow_pony',
    hairHex: 0x24161a,
    hairHighlightHex: 0x633c4c,
    skinHex: 0xffe4d8,
    eyeColorHex: 0x1d82e8,
    browColorHex: 0x2f1d24,
    lipColorHex: 0xf472b6,
    outfitHex: 0x38bdf8,
    hoodieHex: 0x38bdf8,
    accentHex: 0xc084fc,
    blushHex: '#f472b6',
    swatchTop: '#38bdf8',
    swatchHair: '#24161a',
    swatchHairHighlight: '#6b4254',
    swatchSkin: '#ffe4d8',
    swatchEye: '#1d82e8',
    swatchLip: '#f472b6',
    swatchAccent: '#c084fc',
    hasHairBow: true,
    defaultOfficePartner: 'boy_aarav',
  },
  {
    id: 'girl_sita',
    name: 'Sita',
    gender: 'girl',
    roleTag: 'Royal Empress',
    description: 'Royal violet-gold attire, ornate tiara, jasmine gajra bun, golden-amber eyes & double jhumkas.',
    faceTraits: ['Gold Tiara', 'Gajra Bun', 'Violet Royal', 'Amber Eyes'],
    hairStyle: 'royal_bun',
    hairHex: 0x0f0d1a,
    hairHighlightHex: 0x4c1d95,
    skinHex: 0xdca078,
    eyeColorHex: 0xb45309,
    browColorHex: 0x1a1324,
    lipColorHex: 0xbe123c,
    outfitHex: 0x7e22ce,
    hoodieHex: 0x7e22ce,
    accentHex: 0xfbbf24,
    blushHex: '#cf5d5b',
    swatchTop: '#7e22ce',
    swatchHair: '#0f0d1a',
    swatchHairHighlight: '#4c1d95',
    swatchSkin: '#dca078',
    swatchEye: '#b45309',
    swatchLip: '#be123c',
    swatchAccent: '#fbbf24',
    hasBindi: 'crimson',
    hasJhumka: true,
    hasRoyalCrown: true,
    defaultOfficePartner: 'boy_rohan',
  },
  {
    id: 'boy_umesh',
    name: 'Umesh',
    gender: 'boy',
    roleTag: 'Classic Gentleman',
    description: 'Olive bowler hat, wavy chestnut hair, emerald eyes, pinstriped shirt, red bowtie & waistcoat!',
    faceTraits: ['Green Eyes', 'Olive Hat', 'Red Bowtie', 'Brown Oxfords'],
    hairStyle: 'tousled_spiky',
    hairHex: 0x52301d,
    hairHighlightHex: 0x865435,
    skinHex: 0xf6cba8,
    eyeColorHex: 0x1f9e38,
    browColorHex: 0x4b2a19,
    lipColorHex: 0xd97d68,
    outfitHex: 0x556c34,
    hoodieHex: 0x475c2b,
    accentHex: 0x3f5226,
    tieHex: 0xb0271b,
    shoeHex: 0x5b2713,
    blushHex: '#e68c74',
    swatchTop: '#556c34',
    swatchHair: '#52301d',
    swatchHairHighlight: '#865435',
    swatchSkin: '#f6cba8',
    swatchEye: '#1f9e38',
    swatchLip: '#d97d68',
    swatchAccent: '#b0271b',
    defaultOfficePartner: 'girl_purnima',
  },
  {
    id: 'boy_aarav',
    name: 'Aarav',
    gender: 'boy',
    roleTag: 'Navy Dashing',
    description: 'Royal navy bowler hat with gold feather plume, jet-black wavy hair, bright blue eyes & gold bowtie!',
    faceTraits: ['Blue Eyes', 'Navy Hat', 'Gold Feather', 'Black Hair'],
    hairStyle: 'sporty_cap',
    hairHex: 0x171a24,
    hairHighlightHex: 0x475569,
    skinHex: 0xfce1cc,
    eyeColorHex: 0x0284c7,
    browColorHex: 0x1e2430,
    lipColorHex: 0xe27a72,
    outfitHex: 0x1d4ed8,
    hoodieHex: 0x1e3a8a,
    accentHex: 0x172554,
    tieHex: 0xf59e0b,
    shoeHex: 0x261a18,
    blushHex: '#f08e7a',
    swatchTop: '#1d4ed8',
    swatchHair: '#171a24',
    swatchHairHighlight: '#475569',
    swatchSkin: '#fce1cc',
    swatchEye: '#0284c7',
    swatchLip: '#e27a72',
    swatchAccent: '#f59e0b',
    hasHatFeather: true,
    defaultOfficePartner: 'girl_aarya',
  },
  {
    id: 'boy_rohan',
    name: 'Rohan',
    gender: 'boy',
    roleTag: 'Royal Executive',
    description: 'Burgundy bowler hat & tailored waistcoat, gold bowtie, smart glasses & neat goatee.',
    faceTraits: ['Gold Glasses', 'Burgundy Hat', 'Neat Beard', 'Gold Bowtie'],
    hairStyle: 'sleek_executive',
    hairHex: 0x1a1516,
    hairHighlightHex: 0x403538,
    skinHex: 0xe3ac86,
    eyeColorHex: 0x54311c,
    browColorHex: 0x1d1719,
    lipColorHex: 0xb96859,
    outfitHex: 0x7b1e34,
    hoodieHex: 0x611527,
    accentHex: 0x4a101d,
    tieHex: 0xf59e0b,
    shoeHex: 0x3b1810,
    blushHex: '#cf7760',
    swatchTop: '#7b1e34',
    swatchHair: '#1a1516',
    swatchHairHighlight: '#403538',
    swatchSkin: '#e3ac86',
    swatchEye: '#5e341e',
    swatchLip: '#b96859',
    swatchAccent: '#f59e0b',
    hasGlasses: true,
    hasGoatee: true,
    defaultOfficePartner: 'girl_sita',
  },
];

export const DEFAULT_PLAYER_CHARACTER: PlayableCharacterId = 'girl_purnima';
export const DEFAULT_PARTNER_CHARACTER: PlayableCharacterId = 'boy_umesh';

export function getCharacterPreset(id?: PlayableCharacterId | null): CharacterPresetDef {
  return (
    CHARACTER_PRESETS.find((c) => c.id === id) ??
    CHARACTER_PRESETS[0]
  );
}

export function resolveCharacterPair(
  playerId?: PlayableCharacterId | null,
  partnerId?: PlayableCharacterId | null
): {
  player: CharacterPresetDef;
  partner: CharacterPresetDef;
} {
  const player = getCharacterPreset(playerId ?? DEFAULT_PLAYER_CHARACTER);
  const candidatePartner = getCharacterPreset(
    partnerId ?? player.defaultOfficePartner
  );
  // If user chose a Boy to play, automatically ensure the office partner is a Girl (and vice-versa)
  const partner =
    candidatePartner.gender === player.gender
      ? getCharacterPreset(player.defaultOfficePartner)
      : candidatePartner;
  return { player, partner };
}
