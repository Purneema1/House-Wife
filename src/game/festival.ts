export type FestivalDishId = 'momo' | 'selroti' | 'chiya' | 'chatpate' | 'jeriswari';
export type DanceLaneId = 'left' | 'twirl' | 'clap' | 'right';

export interface FestivalDishDef {
  id: FestivalDishId;
  name: string;
  shortName: string;
  nepaliSubtitle: string;
  recipeNote: string;
  prepAction: string;
  price: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export interface DanceLaneDef {
  id: DanceLaneId;
  label: string;
  stepName: string;
  keyHint: string;
  barColor: string;
  btnColor: string;
}

export interface FestivalNeighborPersona {
  name: string;
  role: string;
  favoriteDish: FestivalDishId;
  greeting: string;
}

export interface FestivalScheduleInfo {
  weekNumber: number;
  dayOfWeek: number; // 1..7
  isGrandFestivalDay: boolean;
  daysUntilGrandFestival: number;
  themeTitle: string;
  themeTagline: string;
  rewardMultiplier: number;
}

export interface FestivalGradeInfo {
  rank: 'Bronze' | 'Silver' | 'Gold' | 'Legend';
  title: string;
  summaryNote: string;
  accentText: string;
}

export interface FestivalResultPayload {
  danceScore: number;
  stallRevenue: number;
  neighborsServed: number;
  totalCoins: number;
  totalXp: number;
  happinessGain: number;
  followersGain: number;
  likesGain: number;
  isGrandDay: boolean;
  weekNumber: number;
  gradeTitle?: string;
}

export const FESTIVAL_DISHES: readonly FestivalDishDef[] = [
  {
    id: 'momo',
    name: 'Steamed Momos',
    shortName: 'Momos',
    nepaliSubtitle: 'Buff & Veg Buffets',
    recipeNote: 'Pleated bamboo-steamed dumplings with roasted tomato-timur achar',
    prepAction: 'Steam Plate',
    price: 14,
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-400/50',
    accentText: 'text-amber-200',
  },
  {
    id: 'selroti',
    name: 'Crispy Sel Roti',
    shortName: 'Sel Roti',
    nepaliSubtitle: 'Traditional Ring Bread',
    recipeNote: 'Sweet rice-flour rings fried crisp in golden ghee',
    prepAction: 'Fry Rings',
    price: 10,
    accentBg: 'bg-orange-500/15',
    accentBorder: 'border-orange-400/50',
    accentText: 'text-orange-200',
  },
  {
    id: 'chiya',
    name: 'Masala Chiya',
    shortName: 'Chiya',
    nepaliSubtitle: 'Matka Spiced Milk Tea',
    recipeNote: 'Simmered Assam leaves with crushed cardamom, ginger & cloves',
    prepAction: 'Pour Cup',
    price: 8,
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-400/50',
    accentText: 'text-emerald-200',
  },
  {
    id: 'chatpate',
    name: 'Tangy Chatpate',
    shortName: 'Chatpate',
    nepaliSubtitle: 'Street Crunch Cone',
    recipeNote: 'Puffed rice tossed with Akbare chili, peanuts, lemon & fresh cilantro',
    prepAction: 'Toss Mix',
    price: 12,
    accentBg: 'bg-rose-500/15',
    accentBorder: 'border-rose-400/50',
    accentText: 'text-rose-200',
  },
  {
    id: 'jeriswari',
    name: 'Jeri Swari',
    shortName: 'Jeri Swari',
    nepaliSubtitle: 'Saffron Syrup Spirals',
    recipeNote: 'Crisp saffron-soaked spirals served hot beside puffy flatbread',
    prepAction: 'Dip Spirals',
    price: 13,
    accentBg: 'bg-yellow-500/15',
    accentBorder: 'border-yellow-400/50',
    accentText: 'text-yellow-200',
  },
] as const;

export const DANCE_LANES: readonly DanceLaneDef[] = [
  {
    id: 'left',
    label: 'Left',
    stepName: 'Jhyaure Step',
    keyHint: 'A',
    barColor: 'bg-amber-400',
    btnColor: 'bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/60 text-amber-200',
  },
  {
    id: 'twirl',
    label: 'Twirl',
    stepName: 'Gunyo Spin',
    keyHint: 'W',
    barColor: 'bg-rose-400',
    btnColor: 'bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/60 text-rose-200',
  },
  {
    id: 'clap',
    label: 'Clap',
    stepName: 'Dohori Taali',
    keyHint: 'S',
    barColor: 'bg-emerald-400',
    btnColor: 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/60 text-emerald-200',
  },
  {
    id: 'right',
    label: 'Right',
    stepName: 'Maruni Sway',
    keyHint: 'D',
    barColor: 'bg-sky-400',
    btnColor: 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/60 text-sky-200',
  },
] as const;

export const FESTIVAL_NEIGHBOR_PERSONAS: readonly FestivalNeighborPersona[] = [
  {
    name: 'Anu',
    role: 'School Teacher',
    favoriteDish: 'momo',
    greeting: 'Hot momos after folk dancing, please!',
  },
  {
    name: 'Sita',
    role: 'Flower Weaver',
    favoriteDish: 'selroti',
    greeting: 'Smells like fresh ghee Sel Roti!',
  },
  {
    name: 'Maya',
    role: 'Boutique Tailor',
    favoriteDish: 'chatpate',
    greeting: 'Extra lemon & chili in my Chatpate!',
  },
  {
    name: 'Priya',
    role: 'Music Student',
    favoriteDish: 'chiya',
    greeting: 'A warm spiced Chiya keeps us singing!',
  },
  {
    name: 'Rina',
    role: 'Next-Door Mom',
    favoriteDish: 'jeriswari',
    greeting: 'Kids are cheering for sweet Jeri Swari!',
  },
  {
    name: 'Bikram',
    role: 'Madal Player',
    favoriteDish: 'momo',
    greeting: 'My hands earned a double momo plate!',
  },
  {
    name: 'Kiran',
    role: 'Shopkeeper',
    favoriteDish: 'selroti',
    greeting: 'Packing crispy Sel Roti for the family!',
  },
  {
    name: 'Hari',
    role: 'Tea Stall Uncle',
    favoriteDish: 'chiya',
    greeting: 'Let me taste Purnima’s famous Masala Chiya!',
  },
] as const;

export const FESTIVAL_NEIGHBORS = FESTIVAL_NEIGHBOR_PERSONAS.map((n) => n.name);

const WEEKLY_THEMES = [
  {
    title: 'Marigold & Madal Mela',
    tagline: 'Community Folk Dance & Momos Stall',
  },
  {
    title: 'Indra Chowk Street Fair',
    tagline: 'Dohori Rhythm & Crispy Sel Roti',
  },
  {
    title: 'Himalayan Lantern Utsav',
    tagline: 'Courtyard Circle Dance & Chiya Stall',
  },
  {
    title: 'Harvest & Harmony Festival',
    tagline: 'Neighborhood Gala & Jeri Swari Treats',
  },
] as const;

// Choreographed Nepali folk rhythm motifs cycled across beats
const FOLK_DANCE_PHRASES: readonly (readonly number[])[] = [
  [0, 2, 3, 2, 1, 2], // Jhyaure Left-Clap-Right-Clap-Twirl-Clap
  [1, 0, 2, 3, 1, 2], // Maruni Spin & Sway
  [0, 3, 0, 3, 2, 1], // Courtyard Dohori Back-and-Forth
  [2, 2, 1, 0, 3, 1], // Taali Double Clap & Spin
];

export function getScheduledBeatLane(beatIndex: number, isFinale: boolean): number {
  const phrase = FOLK_DANCE_PHRASES[Math.floor(beatIndex / 6) % FOLK_DANCE_PHRASES.length];
  const baseLane = phrase[beatIndex % phrase.length];
  if (isFinale && beatIndex % 5 === 4) {
    // Festive twirl flourish during Finale
    return 1;
  }
  return baseLane;
}

export function getFestivalGrade(
  danceScore: number,
  neighborsServed: number,
  stallRevenue: number
): FestivalGradeInfo {
  const composite = danceScore + neighborsServed * 120 + stallRevenue * 6;
  if (composite >= 2800) {
    return {
      rank: 'Legend',
      title: 'Grand Utsav Legend',
      summaryNote: 'Every neighbor cheered for Purnima’s dance & bustling food counter!',
      accentText: 'text-amber-300',
    };
  }
  if (composite >= 1900) {
    return {
      rank: 'Gold',
      title: 'Golden Mela Champion',
      summaryNote: 'Tight madal rhythm and rapid service made your family stall the street favorite.',
      accentText: 'text-yellow-300',
    };
  }
  if (composite >= 1050) {
    return {
      rank: 'Silver',
      title: 'Silver Street Star',
      summaryNote: 'Warm applause from the courtyard crowd and steady plates served!',
      accentText: 'text-sky-300',
    };
  }
  return {
    rank: 'Bronze',
    title: 'Bronze Folk Troupe',
    summaryNote: 'A joyful neighborhood gathering — keep practicing the madal steps!',
    accentText: 'text-orange-300',
  };
}

export function getFestivalSchedule(day: number): FestivalScheduleInfo {
  const safeDay = Math.max(1, Math.floor(day));
  const weekNumber = Math.floor((safeDay - 1) / 7) + 1;
  const dayOfWeek = ((safeDay - 1) % 7) + 1;
  const isGrandFestivalDay = dayOfWeek === 7;
  const daysUntilGrandFestival = 7 - dayOfWeek;
  const theme = WEEKLY_THEMES[(weekNumber - 1) % WEEKLY_THEMES.length];

  return {
    weekNumber,
    dayOfWeek,
    isGrandFestivalDay,
    daysUntilGrandFestival,
    themeTitle: theme.title,
    themeTagline: theme.tagline,
    rewardMultiplier: isGrandFestivalDay ? 2 : 1,
  };
}
