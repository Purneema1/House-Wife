import React from 'react';
import { Play, RotateCcw, Settings, Sparkles } from 'lucide-react';
import purnimaHeroImg from '../assets/images/house_wife_purnima_hero_1796584441089.jpg';
import { HOUSE_LEVELS } from '../game/catalog';
import { sound } from '../game/sound';
import { GameState } from '../game/types';

interface TitleScreenProps {
  gameState: GameState;
  hasSave: boolean;
  onPlay: () => void;
  onNewGame: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  gameState,
  hasSave,
  onPlay,
  onNewGame,
  onOpenSettings,
}) => {
  const levelDef = HOUSE_LEVELS[gameState.level - 1];
  const hasProgress = hasSave && gameState.started;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-rose-100 p-3 sm:p-6 overflow-y-auto overscroll-contain">
      <div className="w-full max-w-3xl rounded-3xl bg-white border border-amber-200/80 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left / Top: 3D Portrait Photo of Purnima */}
        <div className="md:col-span-6 relative bg-gradient-to-b from-amber-100 to-orange-100 flex items-center justify-center">
          <div className="w-full h-72 sm:h-80 md:h-full md:min-h-[460px] overflow-hidden">
            <img
              src={purnimaHeroImg}
              alt="Purnima 3D Character Portrait"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/65 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                Starring
              </div>
              <div className="font-display text-lg font-extrabold leading-tight">
                Purnima &amp; Umesh
              </div>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/20 text-xs font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>3D World</span>
            </div>
          </div>
        </div>

        {/* Right / Bottom: House Wife Title, Play & Settings */}
        <div className="md:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-5 bg-white">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-orange-600">
              3D Family &amp; Home Simulator
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight text-slate-900 mt-1.5 leading-none">
              House Wife
            </h1>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Cook warm family meals, tidy up every room, pick dresses from your bedroom daraz, walk to Dream Mart Shop, and upgrade from a humble cottage to a dream mansion.
            </p>

            {hasProgress && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-[10px] font-semibold uppercase text-amber-700">Day</div>
                  <div className="font-mono-num text-sm font-bold text-slate-900 mt-0.5">
                    Day {gameState.day}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-orange-50 border border-orange-200">
                  <div className="text-[10px] font-semibold uppercase text-orange-700">Home</div>
                  <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                    Lv.{gameState.level} {levelDef.name.split(' ')[0]}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[10px] font-semibold uppercase text-emerald-700">Wallet</div>
                  <div className="font-mono-num text-sm font-bold text-emerald-700 mt-0.5">
                    ${gameState.money.toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => {
                sound.playTap();
                onPlay();
              }}
              className="w-full py-3.5 px-5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display font-bold text-base shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2.5 active:scale-98 transition whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasProgress ? `Play (Continue Day ${gameState.day})` : 'Play'}</span>
            </button>

            <button
              onClick={() => {
                sound.playTap();
                onOpenSettings();
              }}
              className="w-full py-3 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-display font-bold text-sm flex items-center justify-center gap-2 active:scale-98 transition whitespace-nowrap"
            >
              <Settings className="w-4 h-4 text-slate-600" />
              <span>Settings</span>
            </button>

            {hasProgress && (
              <button
                onClick={() => {
                  sound.playTap();
                  onNewGame();
                }}
                className="w-full py-2.5 px-4 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Fresh New Game</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
