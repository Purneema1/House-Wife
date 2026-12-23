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
  kitchenUse: string;
  careTip: string;
}

export const COMPOST_COST = 4;
export const COMPOST_SPEED_MULT = 1.4;
export const GARDEN_PLOT_COUNT = 6;

export const GARDEN_CROPS: readonly GardenCropDef[] = [
  {
    id: 'spinach',
    name: 'Fresh Saag (Spinach)',
    nepaliName: 'Rayo Saag',
    kind: 'vegetable',
    seedCost: 4,
    growDays: 2,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 3,
    harvestCoins: 10,
    harvestXp: 18,
    harvestHappiness: 5,
    accentHex: 0x4ade80,
    leafHex: 0x15803d,
    swatchClass: 'bg-emerald-500',
    description: 'Fast-growing broad greens for wholesome family meals.',
    kitchenUse: 'Essential greens for Dal-Bhat Tarkari & morning paratha sides',
    careTip: 'Takes ~9 hours watered to sprout and 2 full watered days to harvest.',
  },
  {
    id: 'tomato',
    name: 'Vine Tomatoes',
    nepaliName: 'Golbheda',
    kind: 'vegetable',
    seedCost: 6,
    growDays: 4,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 5,
    harvestCoins: 18,
    harvestXp: 30,
    harvestHappiness: 8,
    accentHex: 0xef4444,
    leafHex: 0x16a34a,
    swatchClass: 'bg-rose-500',
    description: 'Juicy trellis tomatoes ripening bright red in valley sun.',
    kitchenUse: 'Roasted into momo achar & spiced family vegetable curries',
    careTip: 'Needs steady daily watering over 4 days; compost boosts speed +40% & +1 veggie.',
  },
  {
    id: 'chili',
    name: 'Akbare Chili Peppers',
    nepaliName: 'Akbare Khursani',
    kind: 'vegetable',
    seedCost: 8,
    growDays: 4,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 6,
    harvestCoins: 22,
    harvestXp: 34,
    harvestHappiness: 8,
    accentHex: 0xdc2626,
    leafHex: 0x166534,
    swatchClass: 'bg-red-600',
    description: 'Fragrant round chilies prized across hillside kitchens.',
    kitchenUse: 'Boosts kitchen vegetable stock (+6) for chatpate & curries',
    careTip: 'Loves warm sunny days across 4 days; compost lifts yield to +7 Vegetables.',
  },
  {
    id: 'cauliflower',
    name: 'Snowball Cauliflower',
    nepaliName: 'Kauli',
    kind: 'vegetable',
    seedCost: 9,
    growDays: 3,
    yieldGroceryId: 'vegetables',
    yieldGroceryAmount: 6,
    harvestCoins: 20,
    harvestXp: 32,
    harvestHappiness: 8,
    accentHex: 0xfef9c3,
    leafHex: 0x15803d,
    swatchClass: 'bg-lime-500',
    description: 'Crisp creamy curds wrapped inside broad emerald leaves.',
    kitchenUse: 'Slow-cooked Aloo-Kauli curry & festival momo filling',
    careTip: 'Matures crisp white curds over 3 watered days for hearty kitchen harvests.',
  },
  {
    id: 'strawberry',
    name: 'Sweet Strawberries',
    nepaliName: 'Bhuin Kafal',
    kind: 'fruit',
    seedCost: 10,
    growDays: 4,
    yieldGroceryId: 'fruits',
    yieldGroceryAmount: 5,
    harvestCoins: 24,
    harvestXp: 36,
    harvestHappiness: 9,
    accentHex: 0xf43f5e,
    leafHex: 0x22c55e,
    swatchClass: 'bg-pink-500',
    description: 'Sweet ruby berries studded with tiny white blossoms.',
    kitchenUse: 'Restocks pantry Fruits for breakfast smoothies & desserts',
    careTip: 'Takes 4 watered days to fruit; rainy days keep berry soil moist automatically.',
  },
  {
    id: 'marigold',
    name: 'Marigold Flowers',
    nepaliName: 'Sayapatri',
    kind: 'flower',
    seedCost: 5,
    growDays: 2,
    yieldGroceryAmount: 0,
    harvestCoins: 24,
    harvestXp: 22,
    harvestHappiness: 10,
    accentHex: 0xf97316,
    leafHex: 0x16a34a,
    swatchClass: 'bg-amber-500',
    description: 'Lush saffron blooms woven into doorway festival garlands.',
    kitchenUse: 'Fresh puja mala garlands & neighborhood festival decor',
    careTip: 'Sprouts in hours and blooms in 2 watered days, lifting happiness +10.',
  },
  {
    id: 'sunflower',
    name: 'Golden Sunflowers',
    nepaliName: 'Suryamukhi',
    kind: 'flower',
    seedCost: 9,
    growDays: 3,
    yieldGroceryAmount: 0,
    harvestCoins: 36,
    harvestXp: 32,
    harvestHappiness: 12,
    accentHex: 0xfacc15,
    leafHex: 0x16a34a,
    swatchClass: 'bg-yellow-400',
    description: 'Tall sunny blossoms attracting friendly garden butterflies.',
    kitchenUse: 'Sold as bright neighborhood table bouquets at top value',
    careTip: 'Grows tall over 3 watered days; compost speeds blooming +40% and adds +$8.',
  },
  {
    id: 'rose',
    name: 'Crimson Roses',
    nepaliName: 'Gulab',
    kind: 'flower',
    seedCost: 12,
    growDays: 5,
    yieldGroceryAmount: 0,
    harvestCoins: 52,
    harvestXp: 48,
    harvestHappiness: 16,
    accentHex: 0xe11d48,
    leafHex: 0x14532d,
    swatchClass: 'bg-rose-600',
    description: 'Velvet deep-red roses grown for anniversary bouquets.',
    kitchenUse: 'Gift bouquet for Umesh or prized Valley Market floral bundle',
    careTip: 'Longest grow time (5 watered days) — compost speeds growth +40% & adds +$8!',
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

export function getGardenMasteryRank(totalHarvested: number): {
  title: string;
  nextMilestone: number;
} {
  if (totalHarvested >= 30) {
    return { title: 'Himalayan Master Gardener', nextMilestone: totalHarvested };
  }
  if (totalHarvested >= 15) {
    return { title: 'Valley Botanist', nextMilestone: 30 };
  }
  if (totalHarvested >= 6) {
    return { title: 'Courtyard Grower', nextMilestone: 15 };
  }
  return { title: 'Home Gardener', nextMilestone: 6 };
}

export function getPlotHarvestYield(plot: GardenPlotState): {
  groceryAmount: number;
  coins: number;
  happiness: number;
  xp: number;
} {
  const crop = getGardenCrop(plot.cropId);
  if (!crop) return { groceryAmount: 0, coins: 0, happiness: 0, xp: 0 };
  const compostBonus = plot.fertilized ? 1 : 0;
  return {
    groceryAmount: crop.yieldGroceryId ? crop.yieldGroceryAmount + compostBonus : 0,
    coins: crop.harvestCoins + (plot.fertilized ? (crop.kind === 'flower' ? 8 : 4) : 0),
    happiness: crop.harvestHappiness + (plot.fertilized ? 2 : 0),
    xp: crop.harvestXp + (plot.fertilized ? 6 : 0),
  };
}

export function getSproutThresholdDays(crop: GardenCropDef): number {
  return Math.min(0.45, Math.max(0.28, crop.growDays * 0.18));
}

export function getGardenVisualStage(plot: GardenPlotState): number {
  const crop = getGardenCrop(plot.cropId);
  if (!crop) return -1;
  if (plot.growthDays >= crop.growDays - 0.001) return 5;
  const sproutDays = getSproutThresholdDays(crop);
  if (plot.growthDays < sproutDays) return 0; // Sown seeds germinating underground
  const ratio = plot.growthDays / crop.growDays;
  if (ratio < 0.38) return 1; // Tiny green shoots / cotyledons
  if (ratio < 0.62) return 2; // Young leafy stems
  if (ratio < 0.84) return 3; // Medium bushy plant
  return 4; // Budding & nearly ripe
}

export function getGrowthStageLabel(plot: GardenPlotState): string {
  const stage = getGardenVisualStage(plot);
  switch (stage) {
    case -1:
      return 'Raked Soil';
    case 0:
      return 'Seeds Germinating';
    case 1:
      return 'Tiny Sprouts';
    case 2:
      return 'Young Leafy Plants';
    case 3:
      return 'Growing Bushy';
    case 4:
      return 'Budding & Ripening';
    case 5:
    default:
      return 'Ripe & Blooming';
  }
}

export function formatRemainingGrowthTime(plot: GardenPlotState): string {
  const crop = getGardenCrop(plot.cropId);
  if (!crop) return '';
  if (isPlotMature(plot)) return 'Ready!';
  const rate = plot.fertilized ? COMPOST_SPEED_MULT : 1;
  const sproutDays = getSproutThresholdDays(crop);
  if (plot.growthDays < sproutDays) {
    const sproutHours = Math.max(1, Math.ceil(((sproutDays - plot.growthDays) / rate) * 24));
    const totalHours = Math.max(sproutHours, Math.ceil(((crop.growDays - plot.growthDays) / rate) * 24));
    const d = Math.floor(totalHours / 24);
    const h = totalHours % 24;
    const harvestStr = d > 0 ? (h > 0 ? `${d}d ${h}h` : `${d}d`) : `${h}h`;
    return `Sprouts ~${sproutHours}h · Harvest ~${harvestStr}`;
  }
  const remainingDays = Math.max(0, crop.growDays - plot.growthDays);
  const totalHours = Math.max(1, Math.ceil((remainingDays / rate) * 24));
  const d = Math.floor(totalHours / 24);
  const h = totalHours % 24;
  return d > 0 ? (h > 0 ? `~${d}d ${h}h left` : `~${d}d left`) : `~${h}h left`;
}

export function isPlotMature(plot: GardenPlotState): boolean {
  const crop = getGardenCrop(plot.cropId);
  if (!crop) return false;
  return plot.growthDays >= crop.growDays - 0.001;
}

export function isPlotWateredForDay(
  plot: GardenPlotState,
  day: number,
  weather?: WeatherType
): boolean {
  if (!plot.cropId) return false;
  return plot.lastWateredDay >= day || weather === 'rainy' || weather === 'snowy';
}

export function createInitialGardenState(): GardenState {
  return {
    plots: [
      { plotIndex: 0, cropId: 'tomato', plantedDay: 1, growthDays: 2.1, lastWateredDay: 0, fertilized: false },
      { plotIndex: 1, cropId: 'spinach', plantedDay: 1, growthDays: 0.45, lastWateredDay: 0, fertilized: false },
      { plotIndex: 2, cropId: 'marigold', plantedDay: 1, growthDays: 1.45, lastWateredDay: 0, fertilized: false },
      { plotIndex: 3, cropId: 'rose', plantedDay: 1, growthDays: 1.3, lastWateredDay: 0, fertilized: false },
      { plotIndex: 4, cropId: null, plantedDay: 0, growthDays: 0, lastWateredDay: 0, fertilized: false },
      { plotIndex: 5, cropId: null, plantedDay: 0, growthDays: 0, lastWateredDay: 0, fertilized: false },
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
        fertilized: Boolean(existing.fertilized),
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
  if (!crop || isPlotMature(plot) || plot.lastWateredDay >= day) {
    return { plot, didWater: false };
  }
  return {
    plot: {
      ...plot,
      lastWateredDay: day,
    },
    didWater: true,
  };
}

export function fertilizeSinglePlot(plot: GardenPlotState): {
  plot: GardenPlotState;
  didFertilize: boolean;
} {
  const crop = getGardenCrop(plot.cropId);
  if (!crop || plot.fertilized || isPlotMature(plot)) {
    return { plot, didFertilize: false };
  }
  return {
    plot: {
      ...plot,
      fertilized: true,
    },
    didFertilize: true,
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

export function advanceGardenGrowth(
  garden: GardenState,
  elapsedDays: number,
  hydrationDay: number,
  weather?: WeatherType
): { garden: GardenState; newlyMatureNames: string[] } {
  if (elapsedDays <= 0) return { garden, newlyMatureNames: [] };
  let changed = false;
  const newlyMatureNames: string[] = [];

  const nextPlots = garden.plots.map((plot) => {
    const crop = getGardenCrop(plot.cropId);
    if (!crop || isPlotMature(plot)) return plot;
    if (!isPlotWateredForDay(plot, hydrationDay, weather)) return plot;

    const rate = plot.fertilized ? COMPOST_SPEED_MULT : 1;
    const rawNext = plot.growthDays + elapsedDays * rate;
    const clamped =
      rawNext >= crop.growDays - 0.001
        ? crop.growDays
        : Math.round(rawNext * 10000) / 10000;

    if (clamped <= plot.growthDays) return plot;
    changed = true;
    if (clamped >= crop.growDays - 0.001) {
      newlyMatureNames.push(crop.name);
    }
    return {
      ...plot,
      growthDays: clamped,
    };
  });

  if (!changed) {
    return { garden, newlyMatureNames: [] };
  }
  return {
    garden: {
      ...garden,
      plots: nextPlots,
    },
    newlyMatureNames,
  };
}

