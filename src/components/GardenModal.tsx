import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudRain,
  Coins,
  Droplets,
  Flower2,
  ShoppingBasket,
  Sprout,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  createInitialGardenState,
  GARDEN_CROPS,
  GardenCropKind,
  getGardenCrop,
  isPlotMature,
  isPlotWateredForDay,
} from '../game/garden';
import { sound } from '../game/sound';
import { GameState, GardenCropId, WeatherType } from '../game/types';

interface GardenModalProps {
  gameState: GameState;
  weather: WeatherType;
  isWaterTaskNext: boolean;
  onPlantCrop: (plotIndex: number, cropId: GardenCropId) => void;
  onWaterPlot: (plotIndex: number) => void;
  onWaterAll: () => void;
  onHarvestPlot: (plotIndex: number) => void;
  onHarvestAll: () => void;
  onClearPlot: (plotIndex: number) => void;
  onStart3DWaterChore: () => void;
  onClose: () => void;
}

export const GardenModal: React.FC<GardenModalProps> = ({
  gameState,
  weather,
  isWaterTaskNext,
  onPlantCrop,
  onWaterPlot,
  onWaterAll,
  onHarvestPlot,
  onHarvestAll,
  onClearPlot,
  onStart3DWaterChore,
  onClose,
}) => {
  const garden = gameState.garden ?? createInitialGardenState();
  const [plantingPlotIndex, setPlantingPlotIndex] = useState<number | null>(null);
  const [seedFilter, setSeedFilter] = useState<'all' | GardenCropKind>('all');

  const stats = useMemo(() => {
    let planted = 0;
    let mature = 0;
    let needsWater = 0;
    for (const plot of garden.plots) {
      if (!plot.cropId) continue;
      planted += 1;
      if (isPlotMature(plot)) {
        mature += 1;
      } else if (!isPlotWateredForDay(plot, gameState.day, weather)) {
        needsWater += 1;
      }
    }
    return { planted, mature, needsWater };
  }, [garden.plots, gameState.day, weather]);

  const filteredCrops = useMemo(() => {
    if (seedFilter === 'all') return GARDEN_CROPS;
    return GARDEN_CROPS.filter((c) => c.kind === seedFilter);
  }, [seedFilter]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold flex items-center gap-2 truncate">
              <Sprout className="w-5 h-5 text-lime-200 shrink-0" />
              <span>Family Vegetable &amp; Flower Garden</span>
            </h2>
            <p className="text-xs text-emerald-50/95 mt-0.5 flex items-center gap-1.5 flex-wrap">
              <span>Day {gameState.day}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {weather === 'rainy' ? (
                  <CloudRain className="w-3.5 h-3.5 text-sky-200" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-200" />
                )}
                {weather === 'rainy' ? 'Rainy (Auto-Watered)' : 'Sunny'}
              </span>
              <span>·</span>
              <span className="font-mono-num">{stats.mature} Ready</span>
              <span>·</span>
              <span className="font-mono-num">{garden.totalHarvested} Harvested</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/25 font-mono-num text-xs sm:text-sm font-bold flex items-center gap-1">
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
          {/* Kitchen Pantry Grocery Yield Bar */}
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-emerald-900">
              <ShoppingBasket className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Kitchen Pantry Stock:</span>
              <span className="font-mono-num font-bold text-emerald-700">
                {gameState.groceries.vegetables ?? 0} Vegetables
              </span>
              <span className="text-emerald-400">·</span>
              <span className="font-mono-num font-bold text-rose-600">
                {gameState.groceries.fruits ?? 0} Fruits
              </span>
            </div>
            <span className="text-[11px] text-emerald-700">
              Harvested crops restock groceries for family meals
            </span>
          </div>

          {/* Active Daily Task Helper Banner */}
          {isWaterTaskNext && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="font-display font-bold text-sm text-sky-950">
                  Daily Task Ready: Water Garden (+$22 · +20 XP)
                </div>
                <div className="text-xs text-sky-700">
                  Water any garden bed below or play the 3D watering animation outside!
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
                    Plant in Garden Bed #{plantingPlotIndex + 1}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Water crops once each in-game day until harvest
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
                    { id: 'all', label: 'All Seeds' },
                    { id: 'vegetable', label: 'Vegetables' },
                    { id: 'fruit', label: 'Fruits' },
                    { id: 'flower', label: 'Flowers' },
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredCrops.map((crop) => {
                  const canAfford = gameState.money >= crop.seedCost;
                  return (
                    <div
                      key={crop.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-3 h-3 rounded-full shrink-0 ${crop.swatchClass}`}
                            />
                            <span className="font-display font-bold text-sm text-slate-900 truncate">
                              {crop.name}
                            </span>
                          </div>
                          <span className="font-mono-num text-xs font-bold text-slate-700 shrink-0">
                            ${crop.seedCost}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-emerald-700">
                          {crop.nepaliName} · {crop.growDays}{' '}
                          {crop.growDays === 1 ? 'day' : 'days'} ·{' '}
                          {crop.yieldGroceryId
                            ? `+${crop.yieldGroceryAmount} ${
                                crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Vegetables'
                              } + $${crop.harvestCoins}`
                            : `+$${crop.harvestCoins} Bouquet · +${crop.harvestHappiness} Joy`}
                        </div>
                        <p className="text-xs text-slate-500 leading-snug">{crop.description}</p>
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
                  className={`flex-1 min-w-[150px] py-2.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 min-h-[44px] transition ${
                    stats.needsWater > 0
                      ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm active:scale-98'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Droplets className="w-4 h-4" />
                  <span>
                    {stats.needsWater > 0
                      ? `Water All (${stats.needsWater})`
                      : 'All Planted Beds Watered'}
                  </span>
                </button>

                <button
                  disabled={stats.mature === 0}
                  onClick={onHarvestAll}
                  className={`flex-1 min-w-[150px] py-2.5 px-4 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-2 min-h-[44px] transition ${
                    stats.mature > 0
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm active:scale-98'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBasket className="w-4 h-4" />
                  <span>
                    {stats.mature > 0 ? `Harvest All (${stats.mature})` : 'Nothing Ripe Yet'}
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
                        className="rounded-2xl border-2 border-dashed border-amber-300/80 bg-amber-50/50 p-3.5 flex flex-col justify-between gap-3 min-h-[168px]"
                      >
                        <div>
                          <div className="text-[11px] font-semibold text-amber-800">
                            Garden Bed #{plot.plotIndex + 1} · Rich Soil
                          </div>
                          <div className="font-display font-bold text-sm text-slate-800 mt-1">
                            Empty Plot Ready
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Plant fresh vegetables, berries, or flowers.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            sound.playTap();
                            setPlantingPlotIndex(plot.plotIndex);
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[42px] active:scale-98 transition"
                        >
                          <Sprout className="w-4 h-4" />
                          <span>Plant Seeds</span>
                        </button>
                      </div>
                    );
                  }

                  const mature = isPlotMature(plot);
                  const watered = isPlotWateredForDay(plot, gameState.day, weather);
                  const pct = Math.min(100, Math.round((plot.growthDays / crop.growDays) * 100));

                  return (
                    <div
                      key={plot.plotIndex}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 min-h-[168px] ${
                        mature
                          ? 'bg-emerald-50 border-emerald-300 shadow-sm'
                          : watered
                            ? 'bg-sky-50/50 border-sky-200'
                            : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-semibold text-slate-500">
                              Bed #{plot.plotIndex + 1} · {crop.nepaliName}
                            </div>
                            <div className="font-display font-bold text-sm text-slate-900 flex items-center gap-1.5 truncate">
                              <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${crop.swatchClass}`}
                              />
                              <span className="truncate">{crop.name}</span>
                            </div>
                          </div>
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

                        <div className="text-[11px] font-medium text-slate-600">
                          {crop.yieldGroceryId
                            ? `Harvest: +${crop.yieldGroceryAmount} ${
                                crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Veggies'
                              } · +$${crop.harvestCoins}`
                            : `Harvest: +$${crop.harvestCoins} Bouquet · +${crop.harvestHappiness} Joy`}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className={mature ? 'text-emerald-700' : 'text-slate-600'}>
                              {mature
                                ? 'Ripe & Ready!'
                                : watered
                                  ? weather === 'rainy'
                                    ? 'Rain Watered'
                                    : 'Watered Today'
                                  : 'Needs Water Today'}
                            </span>
                            <span className="font-mono-num text-slate-700">
                              {plot.growthDays}/{crop.growDays}d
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

                      {mature ? (
                        <button
                          onClick={() => onHarvestPlot(plot.plotIndex)}
                          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[42px] shadow-sm active:scale-98 transition"
                        >
                          {crop.kind === 'flower' ? (
                            <Flower2 className="w-4 h-4" />
                          ) : (
                            <ShoppingBasket className="w-4 h-4" />
                          )}
                          <span>
                            {crop.yieldGroceryId
                              ? `Harvest (+${crop.yieldGroceryAmount} ${
                                  crop.yieldGroceryId === 'fruits' ? 'Fruits' : 'Veggies'
                                })`
                              : `Harvest Bouquet (+$${crop.harvestCoins})`}
                          </span>
                        </button>
                      ) : watered ? (
                        <div className="w-full py-2.5 rounded-xl bg-sky-100 text-sky-800 font-semibold text-xs flex items-center justify-center gap-1.5 min-h-[42px]">
                          <CheckCircle2 className="w-4 h-4 text-sky-600" />
                          <span>Growing · Water Again Tomorrow</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => onWaterPlot(plot.plotIndex)}
                          className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-xs flex items-center justify-center gap-1.5 min-h-[42px] active:scale-98 transition"
                        >
                          <Droplets className="w-4 h-4" />
                          <span>Water Plot Today</span>
                        </button>
                      )}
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
