import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  CloudUpload,
  Copy,
  Crown,
  Gift,
  Globe,
  Heart,
  LogIn,
  LogOut,
  MessageCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  VolumeX,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { HOUSE_LEVELS } from '../game/catalog';
import {
  CloudSavePayload,
  GoogleAuthDiagnostic,
  OnlineGift,
  OnlinePlayerProfile,
  claimOnlineGift,
  fetchLeaderboardProfiles,
  fetchMyGifts,
  isRunningInIframe,
  sendOnlineGift,
} from '../game/firebase';
import {
  OnlineChatMessage,
  OnlineEmoteId,
  OnlinePlayerPresence,
  normalizeRoomCode,
} from '../game/multiplayer';
import { sound } from '../game/sound';
import { GameState } from '../game/types';

interface OnlineModalProps {
  gameState: GameState;
  user: User | null;
  authReady: boolean;
  playerAlias: string;
  onChangePlayerAlias: (name: string) => void;
  roomCode: string;
  onChangeRoomCode: (room: string) => void;
  wsStatus: 'disconnected' | 'connecting' | 'connected';
  onlineCount: number;
  remotePlayers: OnlinePlayerPresence[];
  chatMessages: OnlineChatMessage[];
  purnimaPos: { x: number; z: number };
  lastCloudSyncAt: number | null;
  pendingCloudSave: CloudSavePayload | null;
  isSyncingCloud: boolean;
  onSendChat: (text: string) => void;
  onSendEmote: (emote: OnlineEmoteId) => void;
  onSignInGoogle: () => Promise<void>;
  onSignInGoogleRedirect?: () => Promise<void>;
  authDiagnostic?: GoogleAuthDiagnostic | null;
  onClearAuthDiagnostic?: () => void;
  onSignOutGoogle: () => Promise<void>;
  onManualSyncCloud: () => Promise<void>;
  onDeleteCloudAccount?: () => Promise<void>;
  mutedSenderIds?: string[];
  onToggleMuteSender?: (senderId: string, senderName: string) => void;
  onRestoreCloudSave: (save: CloudSavePayload) => void;
  onClaimGiftReward: (gift: OnlineGift) => void;
  onSpendGiftCoins: (amount: number, recipientName: string) => void;
  onToast: (msg: string) => void;
  onGiftsLoaded?: (unclaimedCount: number) => void;
  onClose: () => void;
}

const EMOTES: Array<{ id: OnlineEmoteId; label: string; badge: string }> = [
  { id: 'namaste', label: 'Namaste', badge: '🙏' },
  { id: 'wave', label: 'Wave Hi', badge: '👋' },
  { id: 'heart', label: 'Send Love', badge: '❤️' },
  { id: 'dance', label: 'Dance', badge: '💃' },
  { id: 'horn', label: 'Cheer', badge: '🎉' },
];

function formatClockTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export const OnlineModal: React.FC<OnlineModalProps> = ({
  gameState,
  user,
  authReady,
  playerAlias,
  onChangePlayerAlias,
  roomCode,
  onChangeRoomCode,
  wsStatus,
  onlineCount,
  remotePlayers,
  chatMessages,
  purnimaPos,
  lastCloudSyncAt,
  pendingCloudSave,
  isSyncingCloud,
  onSendChat,
  onSendEmote,
  onSignInGoogle,
  onSignInGoogleRedirect,
  authDiagnostic = null,
  onClearAuthDiagnostic,
  onSignOutGoogle,
  onManualSyncCloud,
  onDeleteCloudAccount,
  mutedSenderIds = [],
  onToggleMuteSender,
  onRestoreCloudSave,
  onClaimGiftReward,
  onSpendGiftCoins,
  onToast,
  onGiftsLoaded,
  onClose,
}) => {
  const [tab, setTab] = useState<'room' | 'leaderboard' | 'cloud'>('room');
  const [roomInput, setRoomInput] = useState(roomCode);
  const [aliasInput, setAliasInput] = useState(playerAlias);
  const [chatInput, setChatInput] = useState('');
  const [copiedRoom, setCopiedRoom] = useState(false);

  const [leaderboard, setLeaderboard] = useState<OnlinePlayerProfile[]>([]);
  const [gifts, setGifts] = useState<OnlineGift[]>([]);
  const [loadingSocial, setLoadingSocial] = useState(false);
  const [busyGiftId, setBusyGiftId] = useState<string | null>(null);
  const [sendingToUid, setSendingToUid] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [confirmDeleteCloud, setConfirmDeleteCloud] = useState(false);
  const [deletingCloud, setDeletingCloud] = useState(false);

  const loadSocialData = useCallback(async () => {
    if (!user) {
      setLeaderboard([]);
      setGifts([]);
      onGiftsLoaded?.(0);
      return;
    }
    setLoadingSocial(true);
    try {
      const [lb, myGifts] = await Promise.all([
        fetchLeaderboardProfiles(30),
        fetchMyGifts(),
      ]);
      setLeaderboard(lb);
      setGifts(myGifts);
      onGiftsLoaded?.(myGifts.filter((g) => !g.claimed).length);
    } catch {
      onToast('Could not refresh online leaderboard right now.');
    } finally {
      setLoadingSocial(false);
    }
  }, [user, onGiftsLoaded, onToast]);

  useEffect(() => {
    if (user && (tab === 'leaderboard' || tab === 'cloud')) {
      void loadSocialData();
    }
  }, [user, tab, loadSocialData]);

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playTap();
    const clean = normalizeRoomCode(roomInput);
    setRoomInput(clean);
    onChangeRoomCode(clean);
    onToast(`Switched to Valley Room: ${clean}`);
  };

  const handleSaveAlias = () => {
    sound.playTap();
    const clean = aliasInput.trim().slice(0, 28) || 'Purnima';
    setAliasInput(clean);
    onChangePlayerAlias(clean);
    onToast(`Online display name set to ${clean}`);
  };

  const handleCopyRoom = async () => {
    sound.playTap();
    try {
      await navigator.clipboard?.writeText(roomCode);
      setCopiedRoom(true);
      window.setTimeout(() => setCopiedRoom(false), 1800);
    } catch {
      onToast(`Room code: ${roomCode}`);
    }
  };

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    sound.playTap();
    onSendChat(text);
    setChatInput('');
  };

  const handleSendGiftToPlayer = async (
    target: OnlinePlayerProfile,
    kind: 'marigold' | 'coins'
  ) => {
    if (!user) {
      onToast('Sign in with Google first to send gifts!');
      setTab('cloud');
      return;
    }
    if (kind === 'coins' && gameState.money < 25) {
      onToast('Need $25 coins to send a cash gift.');
      return;
    }
    sound.playTap();
    setSendingToUid(`${target.uid}:${kind}`);
    try {
      await sendOnlineGift(
        target.uid,
        kind,
        kind === 'coins' ? 25 : 15,
        kind === 'coins'
          ? `Namaste ${target.displayName}! Here is $25 from ${playerAlias}!`
          : `Shubhakamana & Marigold flowers from ${playerAlias}!`,
        playerAlias
      );
      if (kind === 'coins') {
        onSpendGiftCoins(25, target.displayName);
      } else {
        sound.playSuccess();
        onToast(`Sent Marigold Blessing to ${target.displayName}!`);
      }
    } catch {
      onToast('Could not send gift right now. Make sure your account is synced.');
    } finally {
      setSendingToUid(null);
    }
  };

  const handleClaimGift = async (gift: OnlineGift) => {
    if (gift.claimed) return;
    sound.playTap();
    setBusyGiftId(gift.id);
    try {
      await claimOnlineGift(gift.id);
      setGifts((prev) => {
        const next = prev.map((g) => (g.id === gift.id ? { ...g, claimed: true } : g));
        onGiftsLoaded?.(next.filter((g) => !g.claimed).length);
        return next;
      });
      onClaimGiftReward(gift);
    } catch {
      onToast('Could not claim gift right now.');
    } finally {
      setBusyGiftId(null);
    }
  };

  const unclaimedGiftsCount = gifts.filter((g) => !g.claimed).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 sm:p-5">
      <div
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[89dvh] rounded-3xl bg-[#0f1623] border border-white/12 text-white shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Clean Header */}
        <div className="px-5 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4 border-b border-white/8 shrink-0 bg-[radial-gradient(ellipse_at_top_left,rgba(16,185,129,0.14),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.08),transparent_55%)]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-lg sm:text-xl tracking-tight text-white leading-tight truncate">
                  Online Valley
                </h2>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-300 truncate">
                  {wsStatus === 'connected' ? (
                    <Wifi className="w-3 h-3 text-emerald-400 shrink-0" />
                  ) : (
                    <WifiOff className="w-3 h-3 text-slate-400 shrink-0" />
                  )}
                  <span className={wsStatus === 'connected' ? 'text-emerald-300 font-medium' : 'text-slate-400'}>
                    {wsStatus === 'connected'
                      ? `${onlineCount} online`
                      : wsStatus === 'connecting'
                        ? 'Connecting'
                        : 'Offline'}
                  </span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span className="truncate font-mono text-[11px] text-slate-400">{roomCode}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playTap();
                onClose();
              }}
              aria-label="Close Online Hub"
              className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center shrink-0 text-slate-200 transition active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Calm Segmented Navigation */}
          <div className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-white/[0.05] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('room');
              }}
              className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                tab === 'room'
                  ? 'bg-white/14 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Room</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('leaderboard');
              }}
              className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                tab === 'leaderboard'
                  ? 'bg-white/14 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Rankings</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setTab('cloud');
              }}
              className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition ${
                tab === 'cloud'
                  ? 'bg-white/14 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              <span>Account</span>
              {unclaimedGiftsCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-rose-300">
                  ({unclaimedGiftsCount})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y game-scroll px-5 py-4 sm:px-6 sm:py-5 space-y-5">
          {tab === 'room' && (
            <>
              {/* Room & Name Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <form onSubmit={handleJoinRoom} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-200">
                      Room Code
                    </label>
                    <button
                      type="button"
                      onClick={handleCopyRoom}
                      className="text-[11px] font-medium text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1 transition"
                    >
                      {copiedRoom ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedRoom ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value)}
                      placeholder="global-valley"
                      maxLength={24}
                      className="flex-1 min-w-0 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0 transition active:scale-95"
                    >
                      Join
                    </button>
                  </div>
                  <div className="flex items-center gap-3 pt-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        setRoomInput('global-valley');
                        onChangeRoomCode('global-valley');
                      }}
                      className="text-slate-400 hover:text-white transition"
                    >
                      Public valley
                    </button>
                    <span className="text-white/15" aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        const code = `nepal-${Math.random().toString(36).slice(2, 6)}`;
                        setRoomInput(code);
                        onChangeRoomCode(code);
                        onToast(`Created private room: ${code}`);
                      }}
                      className="text-sky-300 hover:text-sky-200 font-medium transition"
                    >
                      + New private room
                    </button>
                  </div>
                </form>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-200 block">
                    Display Name
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={aliasInput}
                      onChange={(e) => setAliasInput(e.target.value)}
                      placeholder="Purnima"
                      maxLength={28}
                      className="flex-1 min-w-0 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAlias}
                      className="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold shrink-0 transition active:scale-95"
                    >
                      Save
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Visible above your character and on the Valley Map.
                  </p>
                </div>
              </div>

              {/* Quick Emotes */}
              <div className="pt-4 border-t border-white/8 space-y-2.5">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Quick Emotes</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {EMOTES.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onSendEmote(em.id);
                      }}
                      className="px-3 py-2 rounded-xl bg-white/[0.055] hover:bg-white/[0.11] border border-white/[0.07] text-xs font-medium text-slate-100 flex items-center gap-1.5 active:scale-95 transition"
                    >
                      <span>{em.badge}</span>
                      <span>{em.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Players List */}
              <div className="pt-4 border-t border-white/8 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Players in {roomCode}
                  </span>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {remotePlayers.length + 1} present
                  </span>
                </div>
                <div className="rounded-2xl bg-white/[0.035] divide-y divide-white/[0.06] max-h-36 overflow-y-auto game-scroll">
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-white">{playerAlias}</span>
                      <span className="text-emerald-300/90 ml-1.5 text-[11px]">You</span>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                      Lv.{gameState.level} · {gameState.equippedOutfit}
                    </span>
                  </div>
                  {remotePlayers.length === 0 ? (
                    <div className="px-3.5 py-4 text-center text-xs text-slate-400 leading-relaxed">
                      No other players in <span className="text-slate-200 font-medium">{roomCode}</span> yet.
                      Share the code with friends to walk and drive together live.
                    </div>
                  ) : (
                    remotePlayers.map((rp) => {
                      const dist = Math.round(
                        Math.hypot(rp.x - purnimaPos.x, rp.z - purnimaPos.z)
                      );
                      return (
                        <div
                          key={rp.id}
                          className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-medium text-white">{rp.name}</span>
                            {rp.drivingKind && (
                              <span className="text-amber-300/90 text-[11px] ml-1.5">
                                · {rp.drivingKind}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0 font-mono tabular-nums">
                            Lv.{rp.houseLevel} · {dist}m
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Live Valley Chat */}
              <div className="pt-4 border-t border-white/8 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <MessageCircle className="w-3.5 h-3.5 text-sky-300" />
                  <span>Room Chat</span>
                </div>
                <div className="h-36 overflow-y-auto game-scroll rounded-2xl bg-black/25 p-3 space-y-2">
                  {chatMessages.filter((m) => !mutedSenderIds.includes(m.senderId)).length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      Say Namaste to start chatting with nearby players.
                    </div>
                  ) : (
                    chatMessages
                      .filter((m) => !mutedSenderIds.includes(m.senderId))
                      .map((msg) => (
                        <div
                          key={msg.id}
                          className="text-xs leading-relaxed flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] text-slate-500 font-mono tabular-nums mr-1.5">
                              {formatClockTime(msg.ts)}
                            </span>
                            <span className="font-semibold text-emerald-300">{msg.senderName}: </span>
                            <span className="text-slate-100 break-words">{msg.text}</span>
                          </div>
                          {onToggleMuteSender && (
                            <button
                              type="button"
                              onClick={() => {
                                sound.playTap();
                                onToggleMuteSender(msg.senderId, msg.senderName);
                              }}
                              title={`Mute ${msg.senderName}`}
                              aria-label={`Mute ${msg.senderName}`}
                              className="text-slate-500 hover:text-rose-300 p-0.5 shrink-0 transition"
                            >
                              <VolumeX className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      ))
                  )}
                </div>
                <form onSubmit={handleSubmitChat} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Write a message..."
                    maxLength={140}
                    className="flex-1 min-w-0 rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
                  />
                  <button
                    type="submit"
                    disabled={wsStatus !== 'connected'}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </>
          )}

          {tab === 'leaderboard' && (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-300 shrink-0" />
                    <span className="truncate">Valley Leaderboard</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ranked by house level, savings, and XP.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    void loadSocialData();
                  }}
                  disabled={!user || loadingSocial}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] disabled:opacity-40 text-xs font-medium text-slate-100 inline-flex items-center gap-1.5 shrink-0 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingSocial ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {!user ? (
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 text-center space-y-3">
                  <p className="text-sm text-slate-200 max-w-sm mx-auto leading-relaxed">
                    Sign in with Google to view rankings, save progress to the cloud, and send gifts.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={!authReady || authBusy}
                      onClick={async () => {
                        sound.playTap();
                        setAuthBusy(true);
                        try {
                          await onSignInGoogle();
                        } finally {
                          setAuthBusy(false);
                        }
                      }}
                      className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-2 transition active:scale-95"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{authBusy ? 'Signing in...' : 'Sign In with Google'}</span>
                    </button>
                    {isRunningInIframe() && (
                      <a
                        href={typeof window !== 'undefined' ? window.location.href : '/'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-semibold text-xs inline-flex items-center gap-1.5 transition"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Open Full Tab</span>
                      </a>
                    )}
                  </div>
                  {authDiagnostic && (
                    <div className="rounded-xl bg-rose-500/12 border border-rose-400/30 p-3 text-left text-xs text-rose-100 space-y-2">
                      <div className="font-semibold text-rose-200">
                        Sign-In Issue ({authDiagnostic.code})
                      </div>
                      <p className="text-rose-100/90 leading-relaxed">{authDiagnostic.message}</p>
                      <div className="flex flex-wrap gap-2">
                        {authDiagnostic.canTryRedirect && onSignInGoogleRedirect && (
                          <button
                            type="button"
                            onClick={() => void onSignInGoogleRedirect()}
                            className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                          >
                            Try Redirect Sign-In
                          </button>
                        )}
                        {onClearAuthDiagnostic && (
                          <button
                            type="button"
                            onClick={onClearAuthDiagnostic}
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 font-medium"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : loadingSocial && leaderboard.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Loading leaderboard...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.04] p-6 text-center space-y-3">
                  <p className="text-xs text-slate-300">
                    No public player profiles synced yet. Sync your cloud save to appear here.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onManualSyncCloud()}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
                  >
                    Publish My Profile
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-white/[0.03] divide-y divide-white/[0.06] overflow-hidden">
                  {leaderboard.map((row, idx) => {
                    const isMe = row.uid === user.uid;
                    const levelName =
                      HOUSE_LEVELS[Math.max(0, Math.min(4, row.houseLevel - 1))]?.name ??
                      `Level ${row.houseLevel}`;
                    return (
                      <div
                        key={row.uid}
                        className={`px-3.5 py-3 flex items-center justify-between gap-2 ${
                          isMe ? 'bg-emerald-500/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono tabular-nums text-xs font-bold shrink-0 ${
                              idx === 0
                                ? 'bg-amber-400 text-slate-950'
                                : idx === 1
                                  ? 'bg-slate-300 text-slate-950'
                                  : idx === 2
                                    ? 'bg-orange-400 text-slate-950'
                                    : 'bg-white/[0.07] text-slate-300'
                            }`}
                          >
                            {idx + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-white truncate">
                              {row.displayName}
                              {isMe && (
                                <span className="text-emerald-300 font-normal ml-1.5 text-[11px]">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate tabular-nums">
                              Lv.{row.houseLevel} {levelName} · Day {row.day} · $
                              {row.money.toLocaleString()} · {row.xp} XP
                            </div>
                          </div>
                        </div>

                        {!isMe && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={sendingToUid !== null}
                              onClick={() => void handleSendGiftToPlayer(row, 'marigold')}
                              title="Send Free Marigold Blessing (+Happiness)"
                              className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                            >
                              <Heart className="w-3 h-3" />
                              <span>Bless</span>
                            </button>
                            <button
                              type="button"
                              disabled={sendingToUid !== null || gameState.money < 25}
                              onClick={() => void handleSendGiftToPlayer(row, 'coins')}
                              title="Send $25 Gift"
                              className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-35 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                            >
                              <Gift className="w-3 h-3" />
                              <span>$25</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'cloud' && (
            <>
              {/* Account Profile Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName ?? 'Player'}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-2xl border border-white/15 shrink-0 object-cover"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center shrink-0">
                        <Cloud className="w-5 h-5 text-sky-300" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {user ? user.displayName || 'Google Player' : 'Guest Mode'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {user
                          ? `${user.email ?? 'Signed in'} · Cloud sync active`
                          : 'Local save only · Sign in for cloud backup'}
                      </div>
                    </div>
                  </div>

                  {user ? (
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={async () => {
                        sound.playTap();
                        setAuthBusy(true);
                        try {
                          await onSignOutGoogle();
                        } finally {
                          setAuthBusy(false);
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!authReady || authBusy}
                        onClick={async () => {
                          sound.playTap();
                          setAuthBusy(true);
                          try {
                            await onSignInGoogle();
                          } finally {
                            setAuthBusy(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition active:scale-95"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>{authBusy ? 'Signing in...' : 'Sign In with Google'}</span>
                      </button>
                      {isRunningInIframe() && (
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Open Full Tab</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {!user && authDiagnostic && (
                  <div className="rounded-xl bg-rose-500/12 border border-rose-400/30 p-3 text-xs text-rose-100 space-y-2">
                    <div className="font-semibold text-rose-200">
                      Google Connect Issue ({authDiagnostic.code})
                    </div>
                    <p className="text-rose-100/90 leading-relaxed">{authDiagnostic.message}</p>
                    <div className="flex flex-wrap gap-2">
                      {authDiagnostic.canTryRedirect && onSignInGoogleRedirect && (
                        <button
                          type="button"
                          onClick={() => void onSignInGoogleRedirect()}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                        >
                          Try Redirect Sign-In
                        </button>
                      )}
                      {authDiagnostic.shouldOpenNewTab && (
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-white/15 text-white font-semibold"
                        >
                          Open Full Browser Tab
                        </a>
                      )}
                      {onClearAuthDiagnostic && (
                        <button
                          type="button"
                          onClick={onClearAuthDiagnostic}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 font-medium"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {!user && !authDiagnostic && isRunningInIframe() && (
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    If the preview window blocks the Google popup, tap{' '}
                    <span className="font-semibold text-slate-200">Open Full Tab</span> above.
                  </p>
                )}

                {user && (
                  <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs text-slate-400">
                      {lastCloudSyncAt
                        ? `Last synced at ${formatClockTime(lastCloudSyncAt)}`
                        : 'Ready to back up your house & savings'}
                    </span>
                    <button
                      type="button"
                      disabled={isSyncingCloud}
                      onClick={() => {
                        sound.playTap();
                        void onManualSyncCloud();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition active:scale-95"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>{isSyncingCloud ? 'Syncing...' : 'Sync Cloud Now'}</span>
                    </button>
                  </div>
                )}

                {pendingCloudSave && (
                  <div className="rounded-2xl bg-sky-500/12 border border-sky-400/25 p-3.5 flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-xs min-w-0">
                      <div className="font-semibold text-sky-200 tabular-nums">
                        Cloud Save Found · Day {pendingCloudSave.day} · Lv.{pendingCloudSave.level} · $
                        {pendingCloudSave.money.toLocaleString()}
                      </div>
                      <div className="text-slate-300 mt-0.5">
                        Restore your saved progress onto this device?
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSuccess();
                        onRestoreCloudSave(pendingCloudSave);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold shrink-0 transition"
                    >
                      Load Save
                    </button>
                  </div>
                )}
              </div>

              {/* Gift Inbox */}
              <div className="pt-4 border-t border-white/8 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-rose-300" />
                    <span>Gift Inbox</span>
                    {unclaimedGiftsCount > 0 && (
                      <span className="text-rose-300 font-mono tabular-nums">
                        ({unclaimedGiftsCount} new)
                      </span>
                    )}
                  </h3>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void loadSocialData()}
                      className="text-[11px] text-slate-400 hover:text-white font-medium transition"
                    >
                      Refresh
                    </button>
                  )}
                </div>

                {!user ? (
                  <p className="text-xs text-slate-400">
                    Sign in with Google to receive gifts and blessings from other players.
                  </p>
                ) : gifts.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No gifts yet. Say hi in the Room or Rankings tab.
                  </p>
                ) : (
                  <div className="rounded-2xl bg-white/[0.03] divide-y divide-white/[0.06] max-h-52 overflow-y-auto game-scroll">
                    {gifts.map((gift) => (
                      <div
                        key={gift.id}
                        className={`px-3.5 py-3 flex items-center justify-between gap-2 ${
                          gift.claimed ? 'opacity-55' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white">
                            {gift.fromName} sent{' '}
                            {gift.kind === 'coins'
                              ? `$${gift.amount} Coins`
                              : `${gift.amount}x ${gift.kind}`}
                          </div>
                          {gift.message && (
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              &quot;{gift.message}&quot;
                            </div>
                          )}
                        </div>
                        {gift.claimed ? (
                          <span className="text-[11px] font-medium text-emerald-400 shrink-0">
                            Claimed
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyGiftId === gift.id}
                            onClick={() => void handleClaimGift(gift)}
                            className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold shrink-0 transition"
                          >
                            {busyGiftId === gift.id ? 'Claiming...' : 'Claim'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Privacy & Data Controls */}
              <div className="pt-4 border-t border-white/8 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Privacy &amp; Cloud Data</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Local saves stay on this device. Signing in syncs your house level, savings, and
                  gifts to Firebase Firestore. Room chat is shared only while connected.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px]">
                  <a
                    href="/privacy"
                    className="text-slate-300 hover:text-white underline underline-offset-2 transition"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/delete-account"
                    className="text-rose-300/90 hover:text-rose-200 underline underline-offset-2 transition"
                  >
                    Data Deletion Guide
                  </a>
                </div>

                {user && onDeleteCloudAccount && (
                  <div className="pt-2">
                    {!confirmDeleteCloud ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setConfirmDeleteCloud(true);
                        }}
                        className="py-2 px-3 rounded-xl text-rose-300/90 hover:text-rose-200 hover:bg-rose-500/10 text-xs font-medium inline-flex items-center gap-1.5 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Cloud Profile &amp; Save Data</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingCloud}
                          onClick={async () => {
                            sound.playTap();
                            setDeletingCloud(true);
                            try {
                              await onDeleteCloudAccount();
                              setConfirmDeleteCloud(false);
                            } finally {
                              setDeletingCloud(false);
                            }
                          }}
                          className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold transition"
                        >
                          {deletingCloud ? 'Deleting...' : 'Confirm Permanent Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingCloud}
                          onClick={() => setConfirmDeleteCloud(false)}
                          className="px-3 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
