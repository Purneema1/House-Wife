import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Images,
  LogOut,
  RotateCcw,
  Settings,
  UserRound,
} from 'lucide-react';
import titleSceneLandscapeImg from '../assets/images/title_scene_landscape.webp';
import titleScenePortraitImg from '../assets/images/title_scene_portrait.webp';
import { HOUSE_LEVELS } from '../game/catalog';
import { GoogleAuthDiagnostic, isRunningInIframe } from '../game/firebase';
import { sound } from '../game/sound';
import { GameState } from '../game/types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DreamLifeLogo } from './DreamLifeLogo';

interface TitleScreenProps {
  gameState: GameState;
  hasSave: boolean;
  isFullscreen?: boolean;
  onEnterFullscreen?: () => void;
  onPlay: () => void;
  onNewGame: () => void;
  onOpenAlbum: () => void;
  onOpenSettings: () => void;
  onlineUserName?: string | null;
  onlineUserEmail?: string | null;
  onlineUserPhoto?: string | null;
  liveOnlineCount?: number;
  onOpenOnlineHub?: () => void;
  authReady: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  authBusy?: boolean;
  authError?: GoogleAuthDiagnostic | null;
  onSignInGoogle: () => void;
  onSignInGoogleRedirect: () => void;
  onContinueAsGuest: () => void;
  onSwitchAccount: () => void;
}

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const TitleScreen: React.FC<TitleScreenProps> = ({
  gameState,
  hasSave,
  onPlay,
  onNewGame,
  onOpenAlbum,
  onOpenSettings,
  onlineUserName = null,
  onlineUserEmail = null,
  onlineUserPhoto = null,
  liveOnlineCount = 0,
  onOpenOnlineHub,
  authReady,
  isAuthenticated,
  isGuest,
  authBusy = false,
  authError = null,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onContinueAsGuest,
  onSwitchAccount,
}) => {
  const [isPortraitView, setIsPortraitView] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight >= window.innerWidth : true
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const inIframe = isRunningInIframe();
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  const handleCopyLink = () => {
    sound.playTap();
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(currentUrl).then(() => {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 1800);
      });
    }
  };

  const renderAuthErrorBox = () =>
    authError ? (
      <div className="w-full rounded-xl bg-rose-950/90 border border-rose-400/50 px-3 py-2 text-[11px] leading-snug text-rose-100 text-center space-y-1.5">
        <div className="font-bold text-rose-200">Login failed ({authError.code})</div>
        <div>{authError.message}</div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
          {authError.shouldOpenNewTab && (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-900"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Open Full Browser Tab</span>
            </a>
          )}
          {authError.canTryRedirect && (
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onSignInGoogleRedirect();
              }}
              className="inline-flex items-center justify-center rounded-lg bg-amber-300 hover:bg-amber-200 px-2.5 py-1 text-[11px] font-bold text-slate-950"
            >
              Try Redirect Sign-In
            </button>
          )}
          {(authError.shouldOpenNewTab || authError.code === 'auth/unauthorized-domain') && (
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
          )}
        </div>
      </div>
    ) : null;

  useEffect(() => {
    const syncOrientation = () => {
      setIsPortraitView(window.innerHeight >= window.innerWidth);
    };
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    window.visualViewport?.addEventListener('resize', syncOrientation);
    document.addEventListener('fullscreenchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
      window.visualViewport?.removeEventListener('resize', syncOrientation);
      document.removeEventListener('fullscreenchange', syncOrientation);
    };
  }, []);

  const activeTitleSrc = isPortraitView ? titleScenePortraitImg : titleSceneLandscapeImg;
  const levelDef = HOUSE_LEVELS[gameState.level - 1];
  const hasProgress = hasSave && gameState.started;
  const canPlay = isAuthenticated || isGuest;

  return (
    <div
      className="fixed inset-0 w-screen h-[100dvh] min-h-[100dvh] z-40 overflow-hidden select-none bg-gradient-to-b from-sky-400 via-amber-200 to-emerald-600"
    >
      {/* Fast WebP full-bleed illustrated scene featuring the House, Purnima & Umesh (steady 1:1 framing, no zoom) */}
      {!imageFailed && (
        <img
          src={activeTitleSrc}
          alt="House Wife cozy home with Purnima and Umesh in the sunny garden"
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}

      {/* Subtle animated sunlit shimmer & floating garden sparkles */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full bg-radial from-amber-200/50 via-yellow-200/20 to-transparent blur-2xl title-sun-glow" />
      <span className="pointer-events-none absolute top-[22%] left-[12%] w-2.5 h-2.5 rounded-full bg-amber-200/90 shadow-[0_0_12px_rgba(253,224,71,0.95)] title-sparkle-a" />
      <span className="pointer-events-none absolute top-[32%] right-[14%] w-2 h-2 rounded-full bg-yellow-100/90 shadow-[0_0_10px_rgba(254,240,138,0.95)] title-sparkle-b" />
      <span className="pointer-events-none absolute bottom-[34%] left-[16%] w-2 h-2 rounded-full bg-emerald-200/85 shadow-[0_0_10px_rgba(167,243,208,0.9)] title-sparkle-c" />
      <span className="pointer-events-none absolute bottom-[38%] right-[18%] w-2.5 h-2.5 rounded-full bg-amber-100/90 shadow-[0_0_12px_rgba(253,230,138,0.95)] title-sparkle-d" />

      {/* Subtle bottom contrast vignette so buttons always pop crisply over sunlit grass */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-emerald-950/70 via-emerald-950/25 to-transparent" />

      {/* Title Logo (top sky) + Center Scene Window + Login Gate / Play Controls (bottom grass) */}
      <div className="relative z-10 w-full h-full overflow-y-auto flex flex-col items-center justify-between gap-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] landscape:pt-[max(0.45rem,env(safe-area-inset-top))] landscape:pb-[max(0.65rem,env(safe-area-inset-bottom))] pointer-events-auto">
        {/* Sculpted 3D "DREAM LIFE" Game Logo Crest */}
        <div className="w-full max-w-[340px] sm:max-w-[460px] landscape:max-w-[270px] lg:landscape:max-w-[420px] mt-2 sm:mt-6 landscape:mt-1 lg:landscape:mt-4 title-logo-enter shrink-0">
          <DreamLifeLogo interactive />
        </div>

        {/* Open Center Window so House, Purnima & Umesh shine unobstructed */}
        <div className="flex-1 min-h-3" />

        {!canPlay ? (
          /* Mandatory Google Login / Guest Mode Gate before playing */
          <div className="pointer-events-auto w-full max-w-[320px] sm:max-w-[348px] rounded-3xl bg-slate-950/72 backdrop-blur-md border-2 border-amber-200/45 shadow-[0_14px_38px_rgba(15,23,42,0.58)] p-4 flex flex-col items-center gap-2.5 title-btn-enter-1">
            <div className="text-center">
              <div className="font-display text-sm sm:text-base font-black tracking-wide text-amber-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                Khelna ko lagi Login garnu hos
              </div>
              <div className="text-[11px] font-medium text-emerald-100/85 mt-0.5">
                Sign in with Google or continue as Guest
              </div>
            </div>

            <button
              type="button"
              disabled={!authReady || authBusy}
              onClick={() => {
                sound.unlockAudio();
                sound.playTap();
                onSignInGoogle();
              }}
              className="relative overflow-hidden w-full h-12 rounded-2xl bg-white hover:bg-slate-50 disabled:opacity-70 border-2 border-slate-300 shadow-[0_4px_0_#94a3b8,0_10px_20px_rgba(15,23,42,0.4)] px-4 flex items-center justify-center gap-2.5 text-slate-900 font-display font-extrabold text-sm tracking-wide active:translate-y-0.5 active:shadow-[0_2px_0_#94a3b8] transition whitespace-nowrap"
            >
              {!authReady || authBusy ? (
                <span className="w-4 h-4 rounded-full border-2 border-slate-400 border-t-slate-900 animate-spin shrink-0" />
              ) : (
                <GoogleMark className="w-5 h-5 shrink-0" />
              )}
              <span>
                {!authReady
                  ? 'Checking Account...'
                  : authBusy
                    ? 'Signing in...'
                    : 'Continue with Google'}
              </span>
            </button>

            <button
              type="button"
              disabled={authBusy}
              onClick={() => {
                sound.unlockAudio();
                sound.playTap();
                onContinueAsGuest();
              }}
              className="relative overflow-hidden w-full h-11 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 hover:brightness-105 disabled:opacity-70 border-2 border-amber-950 shadow-[0_4px_0_#78350f,0_8px_16px_rgba(15,23,42,0.35)] px-4 flex items-center justify-center gap-2 text-amber-950 font-display font-black text-sm tracking-wide active:translate-y-0.5 active:shadow-[0_2px_0_#78350f] transition whitespace-nowrap"
            >
              <UserRound className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>Play as Guest</span>
            </button>

            {renderAuthErrorBox()}

            {inIframe && !authError && (
              <div className="w-full flex items-center justify-center gap-2 pt-0.5">
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 px-2.5 py-1 text-[10px] font-semibold text-amber-100 transition"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open Full Tab</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 px-2.5 py-1 text-[10px] font-semibold text-slate-100 transition"
                >
                  {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            )}

            <div className="text-[10px] font-medium text-slate-200/80 text-center leading-tight">
              Google Login saves online · Guest saves on this device
            </div>
          </div>
        ) : (
          /* Bottom Casual-Game Glossy PLAY, NEW GAME & SETTINGS Animated Buttons */
          <div className="pointer-events-auto w-full max-w-[270px] sm:max-w-[300px] shrink-0 flex flex-col items-center gap-2">
            <div className="title-meta-fade w-full rounded-xl bg-slate-950/72 backdrop-blur-sm border border-amber-200/35 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-white shadow-lg">
              <div className="flex items-center gap-2 min-w-0">
                {isAuthenticated && onlineUserPhoto ? (
                  <img
                    src={onlineUserPhoto}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-emerald-300/80 shrink-0"
                  />
                ) : isAuthenticated ? (
                  <GoogleMark className="w-4 h-4 shrink-0" />
                ) : (
                  <UserRound className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="truncate font-display font-bold text-amber-100 leading-tight">
                    {isAuthenticated
                      ? onlineUserName || onlineUserEmail?.split('@')[0] || 'Google User'
                      : 'Guest Player'}
                  </div>
                  <div className="truncate text-[10px] text-emerald-200/85 leading-tight">
                    {isAuthenticated ? onlineUserEmail || 'Signed in with Google' : 'Local Guest Mode'}
                  </div>
                </div>
              </div>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    onSwitchAccount();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/35 px-2 py-1 text-[10px] font-bold text-rose-100 shrink-0 transition"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    sound.playTap();
                    onSignInGoogle();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-900 shrink-0 transition"
                >
                  <GoogleMark className="w-3 h-3" />
                  <span>Login</span>
                </button>
              )}
            </div>

            {!isAuthenticated && renderAuthErrorBox()}

            <div className="w-full title-btn-enter-1">
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playTap();
                  onPlay();
                }}
                className="title-play-pulse relative overflow-hidden w-full h-14 sm:h-16 rounded-2xl bg-gradient-to-b from-fuchsia-400 via-purple-500 to-purple-700 border-2 border-purple-950 shadow-[0_6px_0_#3b0764,0_12px_24px_rgba(15,23,42,0.45)] flex items-center justify-center hover:brightness-110 active:translate-y-1 active:shadow-[0_2px_0_#3b0764] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 whitespace-nowrap"
              >
                <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep" />
                <span className="pointer-events-none absolute inset-x-3 top-1.5 h-2.5 rounded-full bg-white/30" />
                <span className="relative font-display text-3xl sm:text-4xl font-black tracking-wider text-white drop-shadow-[0_3px_0_rgba(59,7,100,0.95)]">
                  PLAY
                </span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-2.5 w-full">
              {hasProgress ? (
                <>
                  <div className="flex-1 title-btn-enter-2">
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlockAudio();
                        sound.playTap();
                        onNewGame();
                      }}
                      className="group title-btn-float-a relative overflow-hidden w-full h-12 rounded-2xl bg-gradient-to-b from-sky-300 via-sky-500 to-blue-700 border-2 border-blue-950 shadow-[0_4px_0_#1e3a8a,0_8px_16px_rgba(15,23,42,0.4)] px-4 flex items-center justify-center gap-2 text-white font-display font-extrabold text-sm tracking-wide hover:brightness-110 active:translate-y-0.5 active:shadow-[0_2px_0_#1e3a8a] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 whitespace-nowrap shrink-0"
                    >
                      <span className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-transparent via-white/35 to-transparent title-sheen-sweep-delayed" />
                      <span className="pointer-events-none absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/30" />
                      <RotateCcw className="relative w-4 h-4 drop-shadow-[0_2px_0_rgba(30,58,138,0.85)] group-hover:-rotate-90 transition-transform duration-300" />
                      <span className="relative drop-shadow-[0_2px_0_rgba(30,58,138,0.85)]">NEW GAME</span>
                    </button>
                  </div>
                  <div className="title-btn-enter-3">
                    <button
                      type="button"
                      onClick={() => {
                        sound.unlockAudio();
                        sound.playTap();
                        onOpenSettings();
                      }}
                      aria-label="Settings"
                      title="Settings"
                      className="group title-btn-float-b relative overflow-hidden w-12 h-12 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_4px_0_#78350f,0_8px_16px_rgba(15,23,42,0.4)] flex items-center justify-center text-amber-950 hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#78350f] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white shrink-0"
                    >
                      <span className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep-delayed" />
                      <span className="pointer-events-none absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/40" />
                      <Settings className="relative w-6 h-6 stroke-[2.5] title-gear-spin group-hover:rotate-90 transition-transform duration-300" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full title-btn-enter-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlockAudio();
                      sound.playTap();
                      onOpenSettings();
                    }}
                    className="group title-btn-float-a relative overflow-hidden w-full h-12 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-orange-500 border-2 border-amber-950 shadow-[0_4px_0_#78350f,0_8px_16px_rgba(15,23,42,0.4)] px-5 flex items-center justify-center gap-2 text-amber-950 font-display font-black text-base tracking-wide hover:brightness-105 active:translate-y-0.5 active:shadow-[0_2px_0_#78350f] transition duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white whitespace-nowrap"
                  >
                    <span className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/40 to-transparent title-sheen-sweep-delayed" />
                    <span className="pointer-events-none absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/40" />
                    <Settings className="relative w-5 h-5 stroke-[2.5] title-gear-spin group-hover:rotate-90 transition-transform duration-300" />
                    <span className="relative">SETTINGS</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  sound.unlockAudio();
                  sound.playTap();
                  onOpenAlbum();
                }}
                className="title-btn-enter-3 flex-1 h-10 rounded-xl bg-white/90 hover:bg-white border-2 border-amber-900/80 shadow-[0_3px_0_rgba(120,53,15,0.85),0_6px_14px_rgba(15,23,42,0.3)] px-2.5 flex items-center justify-center gap-1.5 text-amber-950 font-display font-bold text-[11px] tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
              >
                <Images className="w-4 h-4 text-amber-700 shrink-0" />
                <span>ALBUM</span>
              </button>

              {onOpenOnlineHub && (
                <button
                  type="button"
                  onClick={() => {
                    sound.unlockAudio();
                    sound.playTap();
                    onOpenOnlineHub();
                  }}
                  className="title-btn-enter-3 flex-1 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 border-2 border-emerald-950 shadow-[0_3px_0_#064e3b,0_6px_14px_rgba(15,23,42,0.3)] px-2.5 flex items-center justify-center gap-1.5 text-slate-950 font-display font-extrabold text-[11px] tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>
                    {liveOnlineCount > 0 ? `ONLINE (${liveOnlineCount})` : 'ONLINE HUB'}
                  </span>
                </button>
              )}
            </div>



            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  void install();
                }}
                className="title-btn-enter-3 w-full h-10 rounded-xl bg-emerald-500 hover:bg-emerald-600 border-2 border-emerald-900 shadow-[0_3px_0_#064e3b,0_6px_14px_rgba(15,23,42,0.35)] px-4 flex items-center justify-center gap-2 text-white font-display font-bold text-xs tracking-wide active:translate-y-0.5 transition whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>INSTALL APP</span>
              </button>
            )}

            {hasProgress && (
              <div className="title-meta-fade text-xs font-bold text-white/95 tracking-wide drop-shadow-[0_2px_4px_rgba(15,23,42,0.9)] text-center tabular-nums">
                Day {gameState.day} · {levelDef.name} · ${gameState.money.toLocaleString()}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
