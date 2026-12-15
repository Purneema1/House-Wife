export type FestivalDishId = 'momo' | 'selroti' | 'chiya' | 'chatpate';
export type DanceLaneId = 'left' | 'twirl' | 'clap' | 'right';

export interface FestivalDishDef {
  id: FestivalDishId;
  name: string;
  shortName: string;
  price: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export interface DanceLaneDef {
  id: DanceLaneId;
  label: string;
  keyHint: string;
  barColor: string;
  btnColor: string;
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
}

export const FESTIVAL_DISHES: readonly FestivalDishDef[] = [
  {
    id: 'momo',
    name: 'Steamed Momos',
    shortName: 'Momos',
    price: 14,
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-400/50',
    accentText: 'text-amber-200',
  },
  {
    id: 'selroti',
    name: 'Crispy Sel Roti',
    shortName: 'Sel Roti',
    price: 10,
    accentBg: 'bg-orange-500/15',
    accentBorder: 'border-orange-400/50',
    accentText: 'text-orange-200',
  },
  {
    id: 'chiya',
    name: 'Masala Chiya',
    shortName: 'Chiya',
    price: 8,
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-400/50',
    accentText: 'text-emerald-200',
  },
  {
    id: 'chatpate',
    name: 'Tangy Chatpate',
    shortName: 'Chatpate',
    price: 12,
    accentBg: 'bg-rose-500/15',
    accentBorder: 'border-rose-400/50',
    accentText: 'text-rose-200',
  },
] as const;

export const DANCE_LANES: readonly DanceLaneDef[] = [
  {
    id: 'left',
    label: 'Left',
    keyHint: 'A',
    barColor: 'bg-amber-400',
    btnColor: 'bg-amber-500/20 hover:bg-amber-500/35 border-amber-400/60 text-amber-200',
  },
  {
    id: 'twirl',
    label: 'Twirl',
    keyHint: 'W',
    barColor: 'bg-rose-400',
    btnColor: 'bg-rose-500/20 hover:bg-rose-500/35 border-rose-400/60 text-rose-200',
  },
  {
    id: 'clap',
    label: 'Clap',
    keyHint: 'S',
    barColor: 'bg-emerald-400',
    btnColor: 'bg-emerald-500/20 hover:bg-emerald-500/35 border-emerald-400/60 text-emerald-200',
  },
  {
    id: 'right',
    label: 'Right',
    keyHint: 'D',
    barColor: 'bg-sky-400',
    btnColor: 'bg-sky-500/20 hover:bg-sky-500/35 border-sky-400/60 text-sky-200',
  },
] as const;

export const FESTIVAL_NEIGHBORS = [
  'Anu',
  'Sita',
  'Maya',
  'Priya',
  'Rina',
  'Bikram',
  'Kiran',
  'Hari',
] as const;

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
    tagline: 'Neighborhood Gala & Street Treats',
  },
] as const;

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
