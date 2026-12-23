import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Moon,
  PartyPopper,
  Snowflake,
  Sprout,
  Sun,
  Sunrise,
  Wind,
  X,
} from 'lucide-react';
import { GameState, WeatherType } from '../game/types';
import { getDayForecast, getUpcomingWeatherForecast } from '../game/weather';
import { sound } from '../game/sound';

interface WeatherForecastWidgetProps {
  currentDay: number;
  currentWeather: WeatherType;
  weatherMode: GameState['weatherMode'];
  onWeatherModeChange: (mode: GameState['weatherMode']) => void;
}

export const WeatherForecastWidget: React.FC<WeatherForecastWidgetProps> = React.memo(({
  currentDay,
  currentWeather,
  weatherMode,
  onWeatherModeChange,
}) => {
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const todayForecast = useMemo(() => getDayForecast(currentDay, 0), [currentDay]);
  const upcoming = useMemo(() => getUpcomingWeatherForecast(currentDay, 4), [currentDay]);
  const compactDays = upcoming.slice(0, 3);

  useEffect(() => {
    if (!expanded) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded]);

  const currentConditionLabel =
    currentWeather === 'snowy'
      ? 'Snowfall'
      : currentWeather === 'rainy'
        ? 'Rainy'
        : currentWeather === 'night'
          ? 'Clear Night'
          : currentWeather === 'sunset'
            ? 'Golden Sunset'
            : 'Sunshine';

  const todayGardenHint =
    currentWeather === 'snowy'
      ? 'White snow blankets soil — crops stay frost-moist'
      : currentWeather === 'rainy'
        ? 'Rain auto-waters all 6 garden beds today'
        : todayForecast.gardenAdvisory;

  return (
    <div ref={containerRef} className="relative pt-1 border-t border-white/10">
      <button
        type="button"
        onClick={() => {
          sound.playTap();
          setExpanded((v) => !v);
        }}
        aria-expanded={expanded}
        aria-label="Toggle upcoming weather forecast"
        title="Upcoming in-game weather forecast"
        className="w-full min-w-0 overflow-hidden flex items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-200 hover:bg-white/5 rounded-md px-0.5 py-0.5 transition-colors text-left"
      >
        <span className="hidden sm:inline font-medium text-slate-400 shrink-0">
          Forecast
        </span>
        <span className="sm:hidden font-medium text-slate-400 shrink-0">Next</span>

        <span className="flex items-center justify-center gap-1 sm:gap-2 min-w-0 flex-1 overflow-hidden font-mono tabular-nums">
          {compactDays.map((dayItem, idx) => (
            <React.Fragment key={dayItem.day}>
              {idx > 0 && (
                <span
                  className={`${idx >= 2 ? 'hidden sm:inline' : 'inline'} text-white/20 select-none shrink-0`}
                  aria-hidden="true"
                >
                  ·
                </span>
              )}
              <span
                className={`${idx >= 2 ? 'hidden sm:inline-flex' : 'inline-flex'} items-center gap-0.5 sm:gap-1 whitespace-nowrap shrink-0`}
              >
                <span className={dayItem.festivalDay ? 'text-amber-300 font-bold' : 'text-slate-300'}>
                  {dayItem.shortLabel}
                </span>
                {dayItem.condition === 'snowy' ? (
                  <Snowflake
                    className="w-3 h-3 text-white shrink-0"
                    aria-label="Snow expected"
                  />
                ) : dayItem.condition === 'rainy' ? (
                  <CloudRain
                    className="w-3 h-3 text-sky-300 shrink-0"
                    aria-label="Rain expected"
                  />
                ) : (
                  <Sun
                    className="w-3 h-3 text-amber-300 shrink-0"
                    aria-label="Sunshine expected"
                  />
                )}
                <span
                  className={
                    dayItem.condition === 'snowy'
                      ? 'text-white'
                      : dayItem.condition === 'rainy'
                        ? 'text-sky-200'
                        : 'text-amber-200'
                  }
                >
                  {dayItem.tempC}°
                </span>
              </span>
            </React.Fragment>
          ))}
        </span>

        {expanded ? (
          <ChevronUp className="w-3 h-3 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
        )}
      </button>

      {expanded && (
        <div
          role="region"
          aria-label="Upcoming multi-day weather forecast"
          className="absolute left-0 top-full mt-2.5 z-40 w-[268px] sm:w-[324px] rounded-xl sm:rounded-2xl bg-slate-900/98 border border-white/15 p-3 text-white shadow-2xl"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div>
              <div className="font-display font-bold text-xs sm:text-sm text-white">
                Valley Weather &amp; Garden Advisory
              </div>
              <div className="text-[11px] text-slate-400">
                Day {currentDay} · {weatherMode === 'auto' ? 'Auto valley cycle' : `Locked ${weatherMode}`}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setExpanded(false);
              }}
              aria-label="Close weather forecast"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="py-2.5 space-y-1.5 border-b border-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {currentWeather === 'snowy' ? (
                  <Snowflake className="w-4 h-4 text-white shrink-0" />
                ) : currentWeather === 'rainy' ? (
                  <CloudRain className="w-4 h-4 text-sky-300 shrink-0" />
                ) : currentWeather === 'night' ? (
                  <Moon className="w-4 h-4 text-indigo-300 shrink-0" />
                ) : currentWeather === 'sunset' ? (
                  <Sunrise className="w-4 h-4 text-orange-300 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    Now: {currentConditionLabel} · {todayForecast.tempC}°C
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {weatherMode === 'auto' ? todayForecast.summary : 'Manual sky override active'}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-slate-400 font-mono tabular-nums inline-flex items-center gap-1 shrink-0">
                <Wind className="w-3 h-3 text-slate-400" />
                {todayForecast.windKmh} km/h
              </span>
            </div>

            <div className="text-[11px] text-emerald-300 flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{todayGardenHint}</span>
            </div>
            <div className="text-[11px] text-amber-200 flex items-center gap-1.5">
              <PartyPopper className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{todayForecast.activityTip}</span>
            </div>
          </div>

          <div className="py-2 flex items-center gap-1 border-b border-white/10">
            {(['auto', 'sunny', 'rainy', 'snowy'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  sound.playTap();
                  onWeatherModeChange(mode);
                }}
                className={`flex-1 py-1.5 px-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                  weatherMode === mode
                    ? mode === 'snowy'
                      ? 'bg-sky-200 text-slate-900'
                      : 'bg-sky-500 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                {mode === 'snowy' ? 'Snow' : mode}
              </button>
            ))}
          </div>

          <div className="pt-1 divide-y divide-white/10">
            {upcoming.map((item) => (
              <div
                key={item.day}
                className="py-2 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-100 truncate flex items-center gap-1.5">
                    <span>{item.dayLabel}</span>
                    {item.festivalDay && (
                      <span className="text-[10px] font-semibold text-amber-300">
                        · Grand Festival
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {item.gardenAdvisory}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      item.condition === 'snowy'
                        ? 'text-white'
                        : item.condition === 'rainy'
                          ? 'text-sky-300'
                          : 'text-amber-300'
                    }`}
                  >
                    {item.condition === 'snowy' ? (
                      <Snowflake className="w-3.5 h-3.5 shrink-0" />
                    ) : item.condition === 'rainy' ? (
                      <CloudRain className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{item.conditionLabel}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 w-7 text-right">
                    {item.rainChancePct}%
                  </span>
                  <span className="text-xs font-bold text-white w-8 text-right">
                    {item.tempC}°C
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
