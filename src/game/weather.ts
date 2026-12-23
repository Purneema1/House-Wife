import { GameState, WeatherType } from './types';

export type ForecastCondition = 'sunny' | 'rainy' | 'snowy';

export interface DayForecast {
  day: number;
  shortLabel: string;
  dayLabel: string;
  condition: ForecastCondition;
  conditionLabel: string;
  summary: string;
  tempC: number;
  rainChancePct: number;
  windKmh: number;
  gardenAdvisory: string;
  activityTip: string;
  festivalDay: boolean;
}

const VALLEY_WEEK_PATTERNS: readonly (readonly ForecastCondition[])[] = [
  ['sunny', 'sunny', 'rainy', 'snowy', 'rainy', 'sunny', 'sunny'],
  ['rainy', 'sunny', 'sunny', 'snowy', 'rainy', 'rainy', 'sunny'],
  ['sunny', 'rainy', 'sunny', 'sunny', 'rainy', 'snowy', 'sunny'],
  ['rainy', 'sunny', 'rainy', 'snowy', 'sunny', 'sunny', 'rainy'],
];

const SUNNY_SUMMARIES = [
  'Clear valley sunshine',
  'Warm Himalayan breeze',
  'Bright golden skies',
] as const;

const RAINY_SUMMARIES = [
  'Valley rain expected',
  'Cool monsoon showers',
  'Steady rainfall ahead',
] as const;

const SNOWY_SUMMARIES = [
  'Heavy pure-white valley snowfall',
  'Crisp Himalayan snow blanket',
  'Magical winter blizzard skies',
] as const;

function dayHash(day: number): number {
  const safeDay = Math.max(1, Math.floor(day));
  const x = Math.imul(safeDay ^ 0x9e3779b9, 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

export function getAutoDayCondition(day: number): ForecastCondition {
  const safeDay = Math.max(1, Math.floor(day));
  const zeroBased = safeDay - 1;
  const weekIdx = Math.floor(zeroBased / 7) % VALLEY_WEEK_PATTERNS.length;
  const dayInWeek = zeroBased % 7;
  return VALLEY_WEEK_PATTERNS[weekIdx][dayInWeek];
}

export function isAutoRainyDay(day: number): boolean {
  return getAutoDayCondition(day) === 'rainy';
}

export function isAutoSnowyDay(day: number): boolean {
  return getAutoDayCondition(day) === 'snowy';
}

export function computeWeatherFromState(
  timeMinutes: number,
  mode: GameState['weatherMode'],
  day = 1
): WeatherType {
  if (mode === 'rainy') return 'rainy';
  if (mode === 'snowy') return 'snowy';
  if (mode === 'auto') {
    const autoCond = getAutoDayCondition(day);
    if (autoCond === 'rainy') return 'rainy';
    if (autoCond === 'snowy') return 'snowy';
  }
  if (timeMinutes >= 1230 || timeMinutes < 340) return 'night';
  if (
    (timeMinutes >= 340 && timeMinutes < 430) ||
    (timeMinutes >= 1050 && timeMinutes < 1230)
  ) {
    return 'sunset';
  }
  return 'sunny';
}

export function getDayForecast(day: number, offsetFromToday = 0): DayForecast {
  const safeDay = Math.max(1, Math.floor(day));
  const condition = getAutoDayCondition(safeDay);
  const rainy = condition === 'rainy';
  const snowy = condition === 'snowy';
  const h = dayHash(safeDay);
  const festivalDay = ((safeDay - 1) % 7) === 6;

  const tempC = snowy ? -2 + (h % 4) : rainy ? 17 + (h % 4) : 23 + (h % 5);
  const rainChancePct = snowy ? 85 + (h % 14) : rainy ? 75 + (h % 18) : 5 + (h % 16);
  const windKmh = snowy ? 12 + (h % 10) : rainy ? 14 + (h % 9) : 6 + (h % 7);

  const shortLabel = offsetFromToday === 1 ? 'Tom' : `D${safeDay}`;
  const dayLabel =
    offsetFromToday === 0
      ? `Today (Day ${safeDay})`
      : offsetFromToday === 1
        ? `Tomorrow (Day ${safeDay})`
        : `Day ${safeDay}`;

  const gardenAdvisory = snowy
    ? 'White snow blankets soil — crops stay frost-moist'
    : rainy
      ? 'Rain auto-waters all 6 garden beds'
      : 'Sunny skies — water garden beds for growth';

  const activityTip = festivalDay
    ? 'Grand Neighborhood Festival Day (2x Rewards)'
    : snowy
      ? 'Winter wonderland — see the snowman & white hills!'
      : rainy
        ? 'Great day for cozy cooking & porch tea'
        : 'Ideal for Phewa Lake, flying & garden walks';

  return {
    day: safeDay,
    shortLabel,
    dayLabel,
    condition,
    conditionLabel: snowy ? 'Snow' : rainy ? 'Rain' : 'Sunshine',
    summary: snowy
      ? SNOWY_SUMMARIES[h % SNOWY_SUMMARIES.length]
      : rainy
        ? RAINY_SUMMARIES[h % RAINY_SUMMARIES.length]
        : SUNNY_SUMMARIES[h % SUNNY_SUMMARIES.length],
    tempC,
    rainChancePct,
    windKmh,
    gardenAdvisory,
    activityTip,
    festivalDay,
  };
}

export function getUpcomingWeatherForecast(
  currentDay: number,
  daysAhead = 4
): DayForecast[] {
  const safeCurrent = Math.max(1, Math.floor(currentDay));
  const list: DayForecast[] = [];
  for (let i = 1; i <= daysAhead; i++) {
    list.push(getDayForecast(safeCurrent + i, i));
  }
  return list;
}
