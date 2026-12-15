import { GardenCropId, GardenPlotState, GardenState, WeatherType } from './types';

export type GardenCropKind = 'vegetable' | 'fruit' | 'flower';

export interface GardenCropDef {
  id: GardenCropId;
  name: string;
  nepaliName: string;
  kind: GardenCropKind;
  seedCost: number;
  growDays: number;
  yieldGroceryId?: 'vegetables' | 'fruits';
  yieldGroceryAmount: number;
  harvestCoins: number;
  harvestXp: number;
  harvestHappiness: number;
  accentHex: number;
  leafHex: number;
  swatchClass: string;
  description: string;
}

export const GARDEN_PLOT_COUNT = 6;

export const GARDEN_CROPS: readonly GardenCropDef[] = [
  {
    id: 'spinach',
    name: 'Fresh Saag (Spinach)',
    nepaliName: 'Rayo Saag',
    kind: 'vegetable',
    seedCost: 4,
    growDays: 1,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 2,
    harvestCoins: 6,
    harvestXp: 14,
    harvestHappiness: 4,
    accentHex: 0x4ade80,
    leafHex: 0x15803d,
    swatchClass: 'bg-emerald-500',
    description: 'Fast-growing tender greens for Dal-Bhat lunch.',
  },
  {
    id: 'tomato',
    name: 'Vine Tomatoes',
    nepaliName: 'Golbheda',
    kind: 'vegetable',
    seedCost: 6,
    growDays: 2,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 3,
    harvestCoins: 10,
    harvestXp: 20,
    harvestHappiness: 6,
    accentHex: 0xef4444,
    leafHex: 0x16a34a,
    swatchClass: 'bg-rose-500',
    description: 'Juicy red tomatoes for curries and momo achar.',
  },
  {
    id: 'chili',
    name: 'Akbare Chili Peppers',
    nepaliName: 'Khursani',
    kind: 'vegetable',
    seedCost: 8,
    growDays: 2,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 4,
    harvestCoins: 14,
    harvestXp: 24,
    harvestHappiness: 6,
    accentHex: 0xdc2626,
    leafHex: 0x166534,
    swatchClass: 'bg-red-600',
    description: 'Fragrant spicy backyard harvest boosting kitchen veggies.',
  },
  {
    id: 'strawberry',
    name: 'Sweet Strawberries',
    nepaliName: 'Bhuin Kafal',
    kind: 'fruit',
    seedCost: 10,
    growDays: 2,
    yieldGroceryId: 'fruits',
    yieldGroceryAmount: 3,
    harvestCoins: 16,
    harvestXp: 26,
    harvestHappiness: 8,
    accentHex: 0xf43f5e,
    leafHex: 0x22c55e,
    swatchClass: 'bg-pink-500',
    description: 'Ripe backyard berries that restock Fruits in the pantry.',
  },
  {
    id: 'marigold',
    name: 'Marigold Flowers',
    nepaliName: 'Sayapatri',
    kind: 'flower',
    seedCost: 5,
    growDays: 1,
    yieldGroceryAmount: 0,
    harvestCoins: 18,
    harvestXp: 16,
    harvestHappiness: 9,
    accentHex: 0xf97316,
    leafHex: 0x16a34a,
    swatchClass: 'bg-amber-500',
    description: 'Golden blooms for morning puja and joyful home garlands.',
  },
  {
    id: 'rose',
    name: 'Crimson Roses',
    nepaliName: 'Gulab',
    kind: 'flower',
    seedCost: 12,
    growDays: 3,
    yieldGroceryAmount: 0,
    harvestCoins: 36,
    harvestXp: 34,
    harvestHappiness: 14,
    accentHex: 0xe11d48,
    leafHex: 0x14532d,
    swatchClass: 'bg-rose-600',
    description: 'Prize fragrant roses that fetch top market bouquet value.',
  },
];

export const GARDEN_CROP_MAP: Record<GardenCropId, GardenCropDef> = GARDEN_CROPS.reduce(
  (acc, crop) => {
    acc[crop.id] = crop;
    return acc;
  },
  {} as Record<GardenCropId, GardenCropDef>
);

export function getGardenCrop(cropId: GardenCropId | null | undefined): GardenCropDef | null {
  if (!cropId) return null;
  return GARDEN_CROP_MAP[cropId] ?? null;
}

export function isPlotMature(plot: GardenPlotState): boolean {
  const crop = getGardenCrop(plot.cropId);
  if (!crop) return false;
  return plot.growthDays >= crop.growDays;
}

export function isPlotWateredForDay(
  plot: GardenPlotState,
  day: number,
  weather?: WeatherType
): boolean {
  if (!plot.cropId) return false;
  return plot.lastWateredDay >= day || weather === 'rainy';
}

export function createInitialGardenState(): GardenState {
  return {
    plots: [
      { plotIndex: 0, cropId: 'tomato', plantedDay: 1, growthDays: 2, lastWateredDay: 1 },
      { plotIndex: 1, cropId: 'spinach', plantedDay: 1, growthDays: 0, lastWateredDay: 0 },
      { plotIndex: 2, cropId: 'marigold', plantedDay: 1, growthDays: 1, lastWateredDay: 1 },
      { plotIndex: 3, cropId: 'rose', plantedDay: 1, growthDays: 1, lastWateredDay: 0 },
      { plotIndex: 4, cropId: null, plantedDay: 0, growthDays: 0, lastWateredDay: 0 },
      { plotIndex: 5, cropId: null, plantedDay: 0, growthDays: 0, lastWateredDay: 0 },
    ],
    totalHarvested: 0,
    flowersBloomed: 0,
  };
}

export function normalizeGardenState(raw: GardenState | undefined): GardenState {
  const fallback = createInitialGardenState();
  if (!raw || !Array.isArray(raw.plots)) {
    return fallback;
  }
  const plots: GardenPlotState[] = [];
  for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
    const existing = raw.plots[i];
    if (existing && (existing.cropId === null || Boolean(getGardenCrop(existing.cropId)))) {
      plots.push({
        plotIndex: i,
        cropId: existing.cropId,
        plantedDay: Math.max(0, Number(existing.plantedDay ?? 0)),
        growthDays: Math.max(0, Number(existing.growthDays ?? 0)),
        lastWateredDay: Math.max(0, Number(existing.lastWateredDay ?? 0)),
      });
    } else {
      plots.push({ ...fallback.plots[i], plotIndex: i });
    }
  }
  return {
    plots,
    totalHarvested: Math.max(0, Number(raw.totalHarvested ?? 0)),
    flowersBloomed: Math.max(0, Number(raw.flowersBloomed ?? 0)),
  };
}

export function waterSinglePlot(plot: GardenPlotState, day: number): {
  plot: GardenPlotState;
  didWater: boolean;
} {
  const crop = getGardenCrop(plot.cropId);
  if (!crop || plot.lastWateredDay >= day) {
    return { plot, didWater: false };
  }
  return {
    plot: {
      ...plot,
      lastWateredDay: day,
      growthDays: Math.min(crop.growDays, plot.growthDays + 1),
    },
    didWater: true,
  };
}

export function waterAllPlots(
  garden: GardenState,
  day: number
): { garden: GardenState; wateredCount: number } {
  let wateredCount = 0;
  const nextPlots = garden.plots.map((plot) => {
    const res = waterSinglePlot(plot, day);
    if (res.didWater) wateredCount += 1;
    return res.plot;
  });
  if (wateredCount === 0) {
    return { garden, wateredCount: 0 };
  }
  return {
    garden: {
      ...garden,
      plots: nextPlots,
    },
    wateredCount,
  };
}
