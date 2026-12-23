import React from 'react';
import { Briefcase, Check, Users, X } from 'lucide-react';
import {
  CHARACTER_PRESETS,
  CharacterPresetDef,
  resolveCharacterPair,
} from '../game/characterPresets';
import { sound } from '../game/sound';
import { PlayableCharacterId } from '../game/types';
import { CharacterFacePortrait } from './CharacterFacePortrait';

interface CharacterFacePickerBodyProps {
  playerCharacterId?: PlayableCharacterId;
  partnerCharacterId?: PlayableCharacterId;
  onSelectPair: (playerId: PlayableCharacterId, partnerId: PlayableCharacterId) => void;
  compact?: boolean;
}

export const CharacterFacePickerBody: React.FC<CharacterFacePickerBodyProps> = ({
  playerCharacterId,
  partnerCharacterId,
  onSelectPair,
  compact = false,
}) => {
  const { player, partner } = resolveCharacterPair(playerCharacterId, partnerCharacterId);
  const partnerOptions = CHARACTER_PRESETS.filter((c) => c.gender !== player.gender);

  const handlePickPlayer = (preset: CharacterPresetDef) => {
    sound.playTap();
    const nextPartner =
      partner.gender === preset.gender ? preset.defaultOfficePartner : partner.id;
    onSelectPair(preset.id, nextPartner);
  };

  const handlePickPartner = (preset: CharacterPresetDef) => {
    sound.playTap();
    onSelectPair(player.id, preset.id);
  };

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Active Role Pair Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-300 p-3 flex items-center gap-3">
          <CharacterFacePortrait preset={player} size={compact ? 'sm' : 'md'} />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
              You Play As ({player.gender === 'boy' ? 'Boy' : 'Girl'})
            </div>
            <div className="font-display font-bold text-slate-900 text-sm truncate">
              {player.name}
            </div>
            <div className="text-[11px] text-slate-600 truncate">{player.roleTag}</div>
            <div className="flex flex-wrap gap-1 mt-1">
              {player.faceTraits.slice(0, 2).map((t) => (
                <span
                  key={t}
                  className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-200/70 text-amber-900"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50 border border-sky-300 p-3 flex items-center gap-3">
          <CharacterFacePortrait preset={partner} size={compact ? 'sm' : 'md'} />
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 inline-flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              <span>Office ({partner.gender === 'boy' ? 'Boy' : 'Girl'})</span>
            </div>
            <div className="font-display font-bold text-slate-900 text-sm truncate">
              {partner.name}
            </div>
            <div className="text-[11px] text-slate-600 truncate">
              Drives to office &amp; earns salary
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {partner.faceTraits.slice(0, 2).map((t) => (
                <span
                  key={t}
                  className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-sky-200/70 text-sky-900"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Step 1: Choose Playable Character with Detailed Faces */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-slate-900 text-sm">
            1. Choose Your Character &amp; Face (3 Girls · 3 Boys)
          </h3>
          <span className="text-[11px] font-medium text-emerald-700">
            Live 3D face swap
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CHARACTER_PRESETS.map((preset) => {
            const isSelected = preset.id === player.id;
            const isBoy = preset.gender === 'boy';
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePickPlayer(preset)}
                className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition active:scale-[0.985] ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/90 shadow-sm ring-2 ring-amber-400/40'
                    : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <CharacterFacePortrait preset={preset} size={compact ? 'sm' : 'md'} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-display font-bold text-slate-900 text-sm">
                      {preset.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        isBoy
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isBoy ? 'Boy' : 'Girl'}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                    {preset.roleTag}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {preset.faceTraits.map((trait) => (
                      <span
                        key={trait}
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Choose Opposite-Gender Office Partner */}
      <section className="space-y-2.5">
        <div>
          <h3 className="font-display font-bold text-slate-900 text-sm">
            2. Who Goes to Office? ({player.gender === 'boy' ? 'Choose Girl' : 'Choose Boy'})
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            You play as <strong>{player.name} ({player.gender === 'boy' ? 'Boy' : 'Girl'})</strong>, so pick which {player.gender === 'boy' ? 'girl' : 'boy'} goes to work, drives the car, and earns salary.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {partnerOptions.map((preset) => {
            const isSelected = preset.id === partner.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePickPartner(preset)}
                className={`p-3 rounded-2xl border text-left flex flex-col items-center text-center gap-2 transition active:scale-[0.985] ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/90 ring-2 ring-sky-400/35'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="relative">
                  <CharacterFacePortrait preset={preset} size="md" />
                  {isSelected && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center shadow">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 w-full">
                  <div className="font-display font-bold text-slate-900 text-sm truncate">
                    {preset.name}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-600 truncate">
                    {preset.roleTag}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {preset.faceTraits.slice(0, 2).join(' · ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface CharacterSelectModalProps {
  playerCharacterId?: PlayableCharacterId;
  partnerCharacterId?: PlayableCharacterId;
  onSelectPair: (playerId: PlayableCharacterId, partnerId: PlayableCharacterId) => void;
  onClose: () => void;
}

export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  playerCharacterId,
  partnerCharacterId,
  onSelectPair,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 sm:p-5">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-4 bg-slate-900 text-white border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold truncate">
                Switch Characters &amp; Faces
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Every character has a unique 3D face, hair, eyes &amp; style!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll p-4 sm:p-5">
          <CharacterFacePickerBody
            playerCharacterId={playerCharacterId}
            partnerCharacterId={partnerCharacterId}
            onSelectPair={onSelectPair}
          />
        </div>
      </div>
    </div>
  );
};
