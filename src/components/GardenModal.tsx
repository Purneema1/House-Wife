import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Coins,
  Droplets,
  Flower2,
  Leaf,
  ShoppingBasket,
  Snowflake,
  Sprout,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  COMPOST_COST,
  createInitialGardenState,
  formatRemainingGrowthTime,
  GARDEN_CROPS,
  GardenCropKind,
  getGardenCrop,
  getGardenMasteryRank,
  getGardenVisualStage,
  getGrowthStageLabel,
  getPlotHarvestYield,
  isPlotMature,
  isPlotWateredForDay,
} from '../game/garden';
import { sound } from '../game/sound';
import { GameState, GardenCropId, GardenPlotState, WeatherType } from '../game/types';

interface GardenModalProps {
  gameState: GameState;
  weather: WeatherType;
  isWaterTaskNext: boolean;
  onPlantCrop: (plotIndex: number, cropId: GardenCropId) => void;
  onWaterPlot: (plotIndex: number) => void;
  onWaterAll: () => void;
  onFertilizePlot: (plotIndex: number) => void;
  onHarvestPlot: (plotIndex: number) => void;
  onHarvestAll: () => void;
  onClearPlot: (plotIndex: number) => void;
  onStart3DWaterChore: () => void;
  onClose: () => void;
}

const CropIllustration: React.FC<{
  cropId: GardenCropId | null;
  stage?: number;
  mature?: boolean;
}> = ({ cropId, stage = 5, mature = true }) => {
  if (!cropId) {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
        <rect x="6" y="30" width="52" height="12" rx="4" fill="#a16207" opacity="0.28" />
        <path d="M12 34 H52 M12 38 H52" stroke="#78350f" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" />
      </svg>
    );
  }

  if (stage <= 0) {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
        <ellipse cx="32" cy="39" rx="22" ry="6" fill="#78350f" opacity="0.32" />
        <ellipse cx="20" cy="36" rx="4.5" ry="2.2" fill="#92400e" opacity="0.55" />
        <ellipse cx="32" cy="35" rx="4.5" ry="2.2" fill="#92400e" opacity="0.55" />
        <ellipse cx="44" cy="36" rx="4.5" ry="2.2" fill="#92400e" opacity="0.55" />
        <ellipse cx="20" cy="34" rx="2.5" ry="1.6" fill="#fde68a" />
        <ellipse cx="32" cy="33" rx="2.5" ry="1.6" fill="#f5deb3" />
        <ellipse cx="44" cy="34" rx="2.5" ry="1.6" fill="#fde68a" />
      </svg>
    );
  }

  if (stage === 1) {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
        <ellipse cx="32" cy="40" rx="22" ry="5" fill="#78350f" opacity="0.3" />
        <path d="M24 39 V28 M40 39 V26" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="20" cy="27" rx="5" ry="3" fill="#4ade80" transform="rotate(-20 20 27)" />
        <ellipse cx="28" cy="27" rx="5" ry="3" fill="#22c55e" transform="rotate(20 28 27)" />
        <ellipse cx="36" cy="25" rx="5" ry="3" fill="#4ade80" transform="rotate(-20 36 25)" />
        <ellipse cx="44" cy="25" rx="5" ry="3" fill="#22c55e" transform="rotate(20 44 25)" />
      </svg>
    );
  }

  if (!mature) {
    return (
      <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
        <ellipse cx="32" cy="41" rx="22" ry="4.5" fill="#78350f" opacity="0.28" />
        <path d="M32 40 V18" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="23" cy="28" rx="8" ry="4.5" fill="#22c55e" transform="rotate(-24 23 28)" />
        <ellipse cx="41" cy="26" rx="8" ry="4.5" fill="#16a34a" transform="rotate(24 41 26)" />
        <ellipse cx="26" cy="19" rx="6" ry="3.5" fill="#4ade80" transform="rotate(-15 26 19)" />
        {stage >= 3 && <circle cx="35" cy="15" r="3.5" fill="#fde047" />}
      </svg>
    );
  }

  switch (cropId) {
    case 'spinach':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="42" rx="22" ry="4" fill="#78350f" opacity="0.25" />
          <ellipse cx="22" cy="28" rx="10" ry="13" fill="#15803d" transform="rotate(-22 22 28)" />
          <ellipse cx="42" cy="28" rx="10" ry="13" fill="#16a34a" transform="rotate(22 42 28)" />
          <ellipse cx="32" cy="23" rx="10" ry="14" fill="#22c55e" />
          <path d="M32 36 V15 M23 34 L20 22 M41 34 L44 22" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="42" rx="22" ry="4" fill="#78350f" opacity="0.25" />
          <path d="M32 41 V10 M24 22 L40 28" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="29" r="7" fill="#ef4444" />
          <circle cx="40" cy="31" r="7.5" fill="#dc2626" />
          <circle cx="32" cy="18" r="6.5" fill="#f87171" />
          <circle cx="20" cy="26" r="2" fill="#fca5a5" opacity="0.7" />
          <circle cx="38" cy="28" r="2" fill="#fca5a5" opacity="0.7" />
        </svg>
      );
    case 'chili':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="42" rx="22" ry="4" fill="#78350f" opacity="0.25" />
          <path d="M32 40 V12 M22 20 Q32 14 42 20" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M22 22 C18 28 21 37 25 38 C27 33 27 26 24 22 Z" fill="#dc2626" />
          <path d="M32 19 C30 27 32 36 35 39 C38 33 38 24 35 19 Z" fill="#ef4444" />
          <path d="M42 22 C41 28 43 35 46 37 C48 32 47 25 44 22 Z" fill="#b91c1c" />
        </svg>
      );
    case 'cauliflower':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="42" rx="23" ry="4" fill="#78350f" opacity="0.25" />
          <ellipse cx="18" cy="32" rx="10" ry="7" fill="#15803d" transform="rotate(-18 18 32)" />
          <ellipse cx="46" cy="32" rx="10" ry="7" fill="#16a34a" transform="rotate(18 46 32)" />
          <circle cx="26" cy="25" r="8" fill="#fef9c3" />
          <circle cx="38" cy="25" r="8" fill="#fef08a" />
          <circle cx="32" cy="20" r="9.5" fill="#fffbeb" />
          <circle cx="32" cy="30" r="8.5" fill="#fef9c3" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <ellipse cx="32" cy="42" rx="22" ry="4" fill="#78350f" opacity="0.25" />
          <ellipse cx="32" cy="27" rx="18" ry="10" fill="#16a34a" />
          <path d="M20 26 L26 26 L23 36 Z" fill="#f43f5e" />
          <path d="M36 25 L44 25 L40 37 Z" fill="#e11d48" />
          <circle cx="32" cy="18" r="4" fill="#ffffff" />
          <circle cx="32" cy="18" r="1.6" fill="#facc15" />
        </svg>
      );
    case 'marigold':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <path d="M22 42 V24 M42 42 V24 M32 42 V18" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="22" r="8" fill="#f97316" />
          <circle cx="22" cy="22" r="4.5" fill="#facc15" />
          <circle cx="42" cy="22" r="8" fill="#ea580c" />
          <circle cx="42" cy="22" r="4.5" fill="#fde047" />
          <circle cx="32" cy="15" r="9.5" fill="#fb923c" />
          <circle cx="32" cy="15" r="5" fill="#fef08a" />
        </svg>
      );
    case 'sunflower':
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <path d="M32 43 V20" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="25" cy="34" rx="7" ry="3.5" fill="#22c55e" transform="rotate(-22 25 34)" />
          <ellipse cx="39" cy="31" rx="7" ry="3.5" fill="#16a34a" transform="rotate(22 39 31)" />
          <circle cx="32" cy="17" r="12" fill="#facc15" />
          <circle cx="32" cy="17" r="6.5" fill="#451a03" />
          <circle cx="30" cy="15" r="1.2" fill="#92400e" />
          <circle cx="34" cy="18" r="1.2" fill="#92400e" />
        </svg>
      );
    case 'rose':
    default:
      return (
        <svg viewBox="0 0 64 48" className="w-14 h-11 shrink-0" aria-hidden="true">
          <path d="M22 42 V24 M42 42 V24 M32 42 V18" stroke="#14532d" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="22" cy="22" r="7" fill="#e11d48" />
          <circle cx="42" cy="22" r="7" fill="#be123c" />
          <circle cx="32" cy="15" r="9" fill="#f43f5e" />
          <path d="M28 14 Q32 10 36 14 Q32 19 28 14" fill="#9f1239" />
        </svg>
      );
  }
};

export const GardenModal: React.FC<GardenModalProps> = ({
  gameState,
  weather,
  isWaterTaskNext,
  onPlantCrop,
  onWaterPlot,
  onWaterAll,
  onFertilizePlot,
  onHarvestPlot,
  onHarvestAll,
  onClearPlot,
  onStart3DWaterChore,
  onClose,
}) => {
  const garden = gameState.garden ?? createInitialGardenState();
  const [plantingPlotIndex, setPlantingPlotIndex] = useState<number | null>(null);
  const [seedFilter, setSeedFilter] = useState<'all' | GardenCropKind>('all');

  const mastery = useMemo(
    () => getGardenMasteryRank(garden.totalHarvested),
    [garden.totalHarvested]
  );

  const stats = useMemo(() => {
    let planted = 0;
    let mature = 0;
    let needsWater = 0;
    let pendingVeggies = 0;
    let pendingFruits = 0;
    for (const plot of garden.plots) {
      if (!plot.cropId) continue;
      planted += 1;
      if (isPlotMature(plot)) {
        mature += 1;
        const crop = getGardenCrop(plot.cropId);
        const yieldInfo = getPlotHarvestYield(plot);
        if (crop?.yieldGroceryId === 'vegetables') pendingVeggies += yieldInfo.groceryAmount;
        if (crop?.yieldGroceryId === 'fruits') pendingFruits += yieldInfo.groceryAmount;
      } else if (!isPlotWateredForDay(plot, gameState.day, weather)) {
        needsWater += 1;
      }
    }
    return { planted, mature, needsWater, pendingVeggies, pendingFruits };
  }, [garden.plots, gameState.day, weather]);

  const filteredCrops = useMemo(() => {
    if (seedFilter === 'all') return GARDEN_CROPS;
    return GARDEN_CROPS.filter((c) => c.kind === seedFilter);
  }, [seedFilter]);

  const getPlotRatio = (plot: GardenPlotState) => {
    const crop = getGardenCrop(plot.cropId);
    if (!crop || crop.growDays <= 0) return 1;
    return plot.growthDays / crop.growDays;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-emerald-700 via-green-600 to-teal-600 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold flex items-center gap-2 truncate">
              <Sprout className="w-5 h-5 text-lime-200 shrink-0" />
              <span>Courtyard Vegetable &amp; Flower Garden</span>
            </h2>
            <p className="text-xs text-emerald-50/95 mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>Day {gameState.day}</span>
              <span aria-hidden="true">·</span>
              <span>{mastery.title}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                {weather === 'snowy' ? (
                  <Snowflake className="w-3.5 h-3.5 text-white" />
                ) : weather === 'rainy' ? (
                  <CloudRain className="w-3.5 h-3.5 text-sky-200" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-200" />
                )}
                {weather === 'snowy'
                  ? 'White Snow (Frost-Moist)'
                  : weather === 'rainy'
                    ? 'Rainy (Auto-Watered)'
                    : 'Sunny Valley Sky'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{stats.mature} Ready</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{garden.totalHarvested} Harvested</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/25 font-mono tabular-nums text-xs sm:text-sm font-bold flex items-center gap-1">
              <Coins className="w-4 h-4 text-amber-300" />
              <span>${gameState.money.toLocaleString()}</span>
            </div>
            <button
              onClick={() => {
                sound.playTap();
                onClose();
              }}
              aria-label="Close Garden"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll p-4 sm:p-5 space-y-4">
          {/* Kitchen Pantry Grocery Yield & Harvest Link */}
          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 font-semibold text-emerald-950 flex-wrap">
                <ShoppingBasket className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Pantry Stock:</span>
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  {gameState.groceries.vegetables ?? 0} Vegetables
                  {stats.pendingVeggies > 0 ? ` (+${stats.pendingVeggies} ripe)` : ''}
                </span>
                <span className="text-emerald-400" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-bold text-rose-600">
                  {gameState.groceries.fruits ?? 0} Fruits
                  {stats.pendingFruits > 0 ? ` (+${stats.pendingFruits} ripe)` : ''}
                </span>
              </div>
              <div className="text-[11px] text-emerald-800">
                Seeds need hydration and real time to sprout &amp; ripen. Organic Compost (${COMPOST_COST}) speeds growth +40% and boosts harvest yield.
              </div>
            </div>
            <div className="text-[11px] font-medium text-emerald-700 font-mono tabular-nums">
              {garden.flowersBloomed} Bouquets Bloomed
            </div>
          </div>

          {/* Active Daily Task Helper Banner */}
          {isWaterTaskNext && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="font-display font-bold text-sm text-sky-950">
                  Daily Task Ready: Water Garden (+$22 · +20 XP)
                </div>
                <div className="text-xs text-sky-700">
                  Water any garden bed below or play the 3D watering hose mini-game outside.
                </div>
              </div>
              <button
                onClick={() => {
                  sound.playTap();
                  onStart3DWaterChore();
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold whitespace-nowrap shadow-sm min-h-[40px]"
              >
                Water in 3D View
              </button>
            </div>
          )}

          {/* Seed Picker Sub-View OR 6 Raised Garden Beds */}
          {plantingPlotIndex !== null ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Choose Seeds for Garden Bed #{plantingPlotIndex + 1}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Each crop shows Nepali name, days to ripen, pantry yield, and kitchen pairing.
                  </p>
                </div>
                <button
                  onClick={() => {
                    sound.playTap();
                    setPlantingPlotIndex(null);
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold min-h-[38px]"
                >
                  Back to Beds
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: `All (${GARDEN_CROPS.length})` },
                    { id: 'vegetable', label: 'Vegetables (4)' },
                    { id: 'fruit', label: 'Fruits (1)' },
                    { id: 'flower', label: 'Flowers (3)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      sound.playTap();
                      setSeedFilter(tab.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold min-h-[36px] ${
                      seedFilter === tab.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredCrops.map((crop) => {
                  const canAfford = gameState.money >= crop.seedCost;
                  return (
                    <div
                      key={crop.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <CropIllustration cropId={crop.id} stage={5} mature />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm text-slate-900 truncate">
                              {crop.name}
                            </span>
                            <span className="font-mono tabular-nums text-xs font-bold text-slate-800 shrink-0">
                              ${crop.seedCost}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-emerald-700">
                            {crop.nepaliName} · {crop.growDays}{' '}
                            {crop.growDays === 1 ? 'day' : 'days'} ·{' '}
                            {crop.yieldGroceryId
                              ? `+${crop.yieldGroceryAmount} ${
                                  crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Veggies'
                                } · +$${crop.harvestCoins}`
                              : `+$${crop.harvestCoins} Bouquet · +${crop.harvestHappiness} Joy`}
                          </div>
                          <p className="text-xs text-slate-600 leading-snug">{crop.kitchenUse}</p>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 border-t border-slate-200/80 pt-2">
                        {crop.careTip}
                      </div>

                      <button
                        disabled={!canAfford}
                        onClick={() => {
                          onPlantCrop(plantingPlotIndex, crop.id);
                          setPlantingPlotIndex(null);
                        }}
                        className={`w-full py-2.5 rounded-xl font-display font-bold text-xs min-h-[40px] transition ${
                          canAfford
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {canAfford ? `Plant ${crop.name} ($${crop.seedCost})` : `Need $${crop.seedCost}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              {/* Batch Action Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  disabled={stats.needsWater === 0}
                  onClick={onWaterAll}
                  className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 min-h-[44px] transition ${
                    stats.needsWater > 0
                      ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm active:scale-98'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Droplets className="w-4 h-4" />
                  <span>
                    {stats.needsWater > 0
                      ? `Water All Beds (${stats.needsWater})`
                      : 'All Planted Beds Watered'}
                  </span>
                </button>

                <button
                  disabled={stats.mature === 0}
                  onClick={onHarvestAll}
                  className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 min-h-[44px] transition ${
                    stats.mature > 0
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm active:scale-98'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBasket className="w-4 h-4" />
                  <span>
                    {stats.mature > 0 ? `Harvest All Ripe (${stats.mature})` : 'Nothing Ripe Yet'}
                  </span>
                </button>
              </div>

              {/* 6 Interactive Garden Plot Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {garden.plots.map((plot) => {
                  const crop = getGardenCrop(plot.cropId);
                  if (!crop) {
                    return (
                      <div
                        key={plot.plotIndex}
                        className="rounded-2xl border-2 border-dashed border-amber-300/80 bg-amber-50/45 p-3.5 flex flex-col justify-between gap-3 min-h-[210px]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[11px] font-semibold text-amber-800">
                              Garden Bed #{plot.plotIndex + 1} · Rich Soil
                            </div>
                            <div className="font-display font-bold text-sm text-slate-800 mt-1">
                              Empty Plot Ready
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              Sow vegetables, strawberries, or festival flowers.
                            </p>
                          </div>
                          <CropIllustration cropId={null} />
                        </div>
                        <button
                          onClick={() => {
                            sound.playTap();
                            setPlantingPlotIndex(plot.plotIndex);
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[42px] active:scale-98 transition"
                        >
                          <Sprout className="w-4 h-4" />
                          <span>Choose Seeds &amp; Plant</span>
                        </button>
                      </div>
                    );
                  }

                  const mature = isPlotMature(plot);
                  const watered = isPlotWateredForDay(plot, gameState.day, weather);
                  const ratio = getPlotRatio(plot);
                  const pct = Math.min(100, Math.round(ratio * 100));
                  const visualStage = getGardenVisualStage(plot);
                  const stageLabel = getGrowthStageLabel(plot);
                  const remainLabel = formatRemainingGrowthTime(plot);
                  const yieldInfo = getPlotHarvestYield(plot);
                  const canCompost = !mature && !plot.fertilized && gameState.money >= COMPOST_COST;

                  return (
                    <div
                      key={plot.plotIndex}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 min-h-[210px] ${
                        mature
                          ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                          : watered
                            ? 'bg-sky-50/50 border-sky-200'
                            : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-medium text-slate-500">
                              Bed #{plot.plotIndex + 1} · {crop.nepaliName}
                              {plot.fertilized ? ' · Composted' : ''}
                            </div>
                            <div className="font-display font-bold text-sm text-slate-900 truncate">
                              {crop.name}
                            </div>
                            <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                              {stageLabel}
                            </div>
                          </div>

                          <div className="flex items-start gap-1 shrink-0">
                            <CropIllustration cropId={crop.id} stage={visualStage} mature={mature} />
                            {!mature && (
                              <button
                                onClick={() => {
                                  sound.playTap();
                                  onClearPlot(plot.plotIndex);
                                }}
                                title="Clear Bed"
                                aria-label={`Clear Garden Bed ${plot.plotIndex + 1}`}
                                className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-600">
                          {crop.yieldGroceryId
                            ? `Yield: +${yieldInfo.groceryAmount} ${
                                crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Veggies'
                              } · +$${yieldInfo.coins}`
                            : `Yield: +$${yieldInfo.coins} Bouquet · +${yieldInfo.happiness} Joy`}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                            <span className={mature ? 'text-emerald-700' : 'text-slate-600 truncate'}>
                              {mature
                                ? 'Ready to Harvest!'
                                : watered
                                  ? weather === 'snowy'
                                    ? `Frost-Moist · ${remainLabel}`
                                    : weather === 'rainy'
                                      ? `Rain Hydrated · ${remainLabel}`
                                      : remainLabel
                                  : 'Dry Soil — Water Today'}
                            </span>
                            <span className="font-mono tabular-nums text-slate-700 shrink-0">
                              {pct}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                mature ? 'bg-emerald-500' : 'bg-sky-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {mature ? (
                          <button
                            onClick={() => onHarvestPlot(plot.plotIndex)}
                            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[40px] shadow-sm active:scale-98 transition"
                          >
                            {crop.kind === 'flower' ? (
                              <Flower2 className="w-4 h-4" />
                            ) : (
                              <ShoppingBasket className="w-4 h-4" />
                            )}
                            <span>
                              {crop.yieldGroceryId
                                ? `Harvest (+${yieldInfo.groceryAmount} ${
                                    crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Veggies'
                                  })`
                                : `Harvest Bouquet (+$${yieldInfo.coins})`}
                            </span>
                          </button>
                        ) : (
                          <>
                            {watered ? (
                              <div className="w-full py-2 rounded-xl bg-sky-100 text-sky-800 font-semibold text-xs flex items-center justify-center gap-1.5 min-h-[38px]">
                                <CheckCircle2 className="w-4 h-4 text-sky-600" />
                                <span>Hydrated Today</span>
                              </div>
                            ) : (
                              <button
                                onClick={() => onWaterPlot(plot.plotIndex)}
                                className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[40px] active:scale-98 transition"
                              >
                                <Droplets className="w-4 h-4" />
                                <span>Water Plot Today</span>
                              </button>
                            )}

                            {!plot.fertilized ? (
                              <button
                                disabled={!canCompost}
                                onClick={() => onFertilizePlot(plot.plotIndex)}
                                className={`w-full px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center text-center min-h-[34px] transition ${
                                  canCompost
                                    ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <span>Organic Compost (+40% Speed &amp; Bonus · ${COMPOST_COST})</span>
                              </button>
                            ) : (
                              <div className="text-[11px] font-semibold text-amber-700 flex items-center justify-center gap-1 py-1">
                                <Leaf className="w-3.5 h-3.5" />
                                <span>Enriched with Compost (+Bonus Yield)</span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
