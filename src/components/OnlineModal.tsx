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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 bg-gradient-to-r from-emerald-900/70 via-slate-900 to-sky-900/60 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-bold text-base sm:text-lg text-white">
                  Nepal Valley Online Hub
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    wsStatus === 'connected'
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                      : wsStatus === 'connecting'
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                        : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {wsStatus === 'connected' ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  <span>
                    {wsStatus === 'connected'
                      ? `${onlineCount} Live`
                      : wsStatus === 'connecting'
                        ? 'Connecting...'
                        : 'Offline'}
                  </span>
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                Play live with friends in 3D, climb rankings & sync progress across devices
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playTap();
              onClose();
            }}
            aria-label="Close Online Hub"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 pt-3 pb-2 border-b border-white/10 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setTab('room');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              tab === 'room'
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Live Valley ({onlineCount})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setTab('leaderboard');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              tab === 'leaderboard'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Leaderboard & Gifts</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTap();
              setTab('cloud');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
              tab === 'cloud'
                ? 'bg-sky-400 text-slate-950 shadow'
                : 'bg-white/5 hover:bg-white/10 text-slate-200'
            }`}
          >
            <Cloud className="w-4 h-4" />
            <span>Account & Inbox</span>
            {unclaimedGiftsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] leading-none">
                {unclaimedGiftsCount}
              </span>
            )}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto game-scroll p-4 sm:p-5 space-y-4">
          {tab === 'room' && (
            <>
              {/* Room Code & Name Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <form
                  onSubmit={handleJoinRoom}
                  className="rounded-2xl bg-slate-800/80 border border-white/10 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-300">
                      Multiplayer Room Code
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyRoom}
                      className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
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
                      className="flex-1 min-w-0 rounded-xl bg-slate-950/80 border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shrink-0"
                    >
                      Join
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRoomInput('global-valley');
                        onChangeRoomCode('global-valley');
                      }}
                      className="text-[10px] px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200"
                    >
                      Public: global-valley
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const code = `nepal-${Math.random().toString(36).slice(2, 6)}`;
                        setRoomInput(code);
                        onChangeRoomCode(code);
                        onToast(`Created private room: ${code}`);
                      }}
                      className="text-[10px] px-2 py-0.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200"
                    >
                      + Private Room
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-3 space-y-2">
                  <div className="text-xs font-bold text-amber-300">
                    Your 3D Display Name
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={aliasInput}
                      onChange={(e) => setAliasInput(e.target.value)}
                      placeholder="Purnima"
                      maxLength={28}
                      className="flex-1 min-w-0 rounded-xl bg-slate-950/80 border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAlias}
                      className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shrink-0"
                    >
                      Save
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Shown above your character & on the Valley Map to nearby players.
                  </p>
                </div>
              </div>

              {/* Quick Emotes */}
              <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-3 space-y-2">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Quick Broadcast Emotes (Seen in 3D!)</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EMOTES.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        sound.playTap();
                        onSendEmote(em.id);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition"
                    >
                      <span>{em.badge}</span>
                      <span>{em.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Players In Current Room */}
              <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">
                    Players in {roomCode} ({remotePlayers.length + 1})
                  </span>
                  <span className="text-[11px] text-slate-400">
                    All remote players appear in 3D & Minimap
                  </span>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto game-scroll">
                  <div className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="font-bold text-white truncate">{playerAlias} (You)</span>
                    </div>
                    <span className="text-[11px] text-emerald-200 shrink-0">
                      Lv.{gameState.level} · {gameState.equippedOutfit}
                    </span>
                  </div>
                  {remotePlayers.length === 0 ? (
                    <div className="px-3 py-3 text-center text-xs text-slate-400">
                      No other players in <strong className="text-slate-200">{roomCode}</strong> right now.
                      Share the room code or open another tab to see each other walk & drive live!
                    </div>
                  ) : (
                    remotePlayers.map((rp) => {
                      const dist = Math.round(
                        Math.hypot(rp.x - purnimaPos.x, rp.z - purnimaPos.z)
                      );
                      return (
                        <div
                          key={rp.id}
                          className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                            <span className="font-semibold text-white truncate">{rp.name}</span>
                            {rp.drivingKind && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px]">
                                {rp.drivingKind}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-300 shrink-0 font-mono-num">
                            Lv.{rp.houseLevel} · {dist}m away
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Live Room Chat */}
              <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Live Valley Chat</span>
                </div>
                <div className="h-36 overflow-y-auto game-scroll rounded-xl bg-slate-950/70 border border-white/10 p-2.5 space-y-1.5">
                  {chatMessages.filter((m) => !mutedSenderIds.includes(m.senderId)).length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      Say Namaste to start chatting with online players!
                    </div>
                  ) : (
                    chatMessages
                      .filter((m) => !mutedSenderIds.includes(m.senderId))
                      .map((msg) => (
                        <div key={msg.id} className="text-xs leading-snug flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] text-slate-500 mr-1.5">
                              {formatClockTime(msg.ts)}
                            </span>
                            <span className="font-bold text-emerald-300">{msg.senderName}: </span>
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
                              className="text-slate-500 hover:text-rose-300 p-0.5 shrink-0"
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
                    placeholder="Type message to players in room..."
                    maxLength={140}
                    className="flex-1 min-w-0 rounded-xl bg-slate-950/80 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    disabled={wsStatus !== 'connected'}
                    className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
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
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                    <Crown className="w-4 h-4" />
                    <span>Nepal Dream Homes Leaderboard</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Rankings by House Level, Savings & XP. Send gifts to fellow players!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    void loadSocialData();
                  }}
                  disabled={!user || loadingSocial}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingSocial ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              {!user ? (
                <div className="rounded-2xl bg-slate-800/80 border border-amber-400/30 p-5 text-center space-y-3">
                  <p className="text-sm text-slate-200">
                    Sign in with Google to view global rankings, save to the cloud, and send gifts!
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
                      className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>{authBusy ? 'Signing in...' : 'Sign In with Google'}</span>
                    </button>
                    {isRunningInIframe() && (
                      <a
                        href={typeof window !== 'undefined' ? window.location.href : '/'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sky-200 font-bold text-xs inline-flex items-center gap-1.5"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Open Full Tab</span>
                      </a>
                    )}
                  </div>
                  {authDiagnostic && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 p-3 text-left text-xs text-rose-100 space-y-2">
                      <div className="font-bold text-rose-200">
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
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 font-semibold"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : loadingSocial && leaderboard.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Loading global players...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="rounded-2xl bg-slate-800/70 border border-white/10 p-5 text-center space-y-2">
                  <p className="text-xs text-slate-300">
                    No public player profiles synced yet. Tap &quot;Sync Cloud Now&quot; to publish your house!
                  </p>
                  <button
                    type="button"
                    onClick={() => void onManualSyncCloud()}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold"
                  >
                    Publish My Profile
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((row, idx) => {
                    const isMe = row.uid === user.uid;
                    const levelName =
                      HOUSE_LEVELS[Math.max(0, Math.min(4, row.houseLevel - 1))]?.name ??
                      `Level ${row.houseLevel}`;
                    return (
                      <div
                        key={row.uid}
                        className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                          isMe
                            ? 'bg-emerald-500/15 border-emerald-400/40'
                            : 'bg-slate-800/75 border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono-num text-xs font-black shrink-0 ${
                              idx === 0
                                ? 'bg-amber-400 text-slate-950'
                                : idx === 1
                                  ? 'bg-slate-300 text-slate-950'
                                  : idx === 2
                                    ? 'bg-orange-400 text-slate-950'
                                    : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            #{idx + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-bold text-white truncate">
                              {row.displayName} {isMe ? '(You)' : ''}
                            </div>
                            <div className="text-[11px] text-slate-300 truncate">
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
                              className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <Heart className="w-3 h-3" />
                              <span>Bless</span>
                            </button>
                            <button
                              type="button"
                              disabled={sendingToUid !== null || gameState.money < 25}
                              onClick={() => void handleSendGiftToPlayer(row, 'coins')}
                              title="Send $25 Gift"
                              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/40 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1"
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
              {/* Account Card */}
              <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName ?? 'Player'}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full border-2 border-sky-400/60 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
                        <Cloud className="w-5 h-5 text-sky-300" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {user ? user.displayName || 'Google Player' : 'Guest Mode (Local Save)'}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {user
                          ? `${user.email ?? 'Signed in'} · Cloud Sync Active`
                          : 'Sign in with Google for Cloud Save, Leaderboard & Neighbor Gifts'}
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
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5"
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
                        className="px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>{authBusy ? 'Signing in...' : 'Sign In with Google'}</span>
                      </button>
                      {isRunningInIframe() && (
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sky-200 text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Open Full Tab</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {!user && authDiagnostic && (
                  <div className="rounded-xl bg-rose-500/15 border border-rose-400/40 p-3 text-xs text-rose-100 space-y-2">
                    <div className="font-bold text-rose-200">
                      Google Connect Issue ({authDiagnostic.code})
                    </div>
                    <p className="text-rose-100/90 leading-relaxed">{authDiagnostic.message}</p>
                    <div className="flex flex-wrap gap-2">
                      {authDiagnostic.canTryRedirect && onSignInGoogleRedirect && (
                        <button
                          type="button"
                          onClick={() => void onSignInGoogleRedirect()}
                          className="px-3 py-1.5 rounded-lg bg-sky-400 text-slate-950 font-bold"
                        >
                          Try Redirect Sign-In
                        </button>
                      )}
                      {authDiagnostic.shouldOpenNewTab && (
                        <a
                          href={typeof window !== 'undefined' ? window.location.href : '/'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                        >
                          Open Full Browser Tab
                        </a>
                      )}
                      {onClearAuthDiagnostic && (
                        <button
                          type="button"
                          onClick={onClearAuthDiagnostic}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 font-semibold"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {!user && !authDiagnostic && isRunningInIframe() && (
                  <p className="text-[11px] text-amber-200/80 leading-relaxed">
                    Playing inside preview frame: if your browser blocks the Google login popup, tap{' '}
                    <span className="font-bold text-amber-200">Open Full Tab</span> above.
                  </p>
                )}

                {user && (
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs text-slate-300">
                      {lastCloudSyncAt
                        ? `Last synced at ${formatClockTime(lastCloudSyncAt)}`
                        : 'Ready to sync your current house & savings'}
                    </div>
                    <button
                      type="button"
                      disabled={isSyncingCloud}
                      onClick={() => {
                        sound.playTap();
                        void onManualSyncCloud();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>{isSyncingCloud ? 'Syncing...' : 'Sync Cloud Now'}</span>
                    </button>
                  </div>
                )}

                {pendingCloudSave && (
                  <div className="rounded-xl bg-sky-500/15 border border-sky-400/40 p-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-xs">
                      <div className="font-bold text-sky-200">
                        Cloud Save Found (Day {pendingCloudSave.day} · Lv.{pendingCloudSave.level} · $
                        {pendingCloudSave.money.toLocaleString()})
                      </div>
                      <div className="text-slate-300">
                        Restore your saved cloud progress onto this device?
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playSuccess();
                        onRestoreCloudSave(pendingCloudSave);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold shrink-0"
                    >
                      Load Cloud Save
                    </button>
                  </div>
                )}
              </div>

              {/* Neighbor Gift Inbox */}
              <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-rose-300 flex items-center gap-1.5">
                    <Gift className="w-4 h-4" />
                    <span>Neighbor Gift Inbox ({unclaimedGiftsCount} New)</span>
                  </h3>
                  {user && (
                    <button
                      type="button"
                      onClick={() => void loadSocialData()}
                      className="text-xs text-sky-300 hover:text-sky-200 font-semibold"
                    >
                      Refresh Inbox
                    </button>
                  )}
                </div>

                {!user ? (
                  <p className="text-xs text-slate-400">
                    Sign in with Google to receive coins and blessings sent by other players.
                  </p>
                ) : gifts.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Your inbox is empty right now. Say hi in the Live Valley or Leaderboard!
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto game-scroll">
                    {gifts.map((gift) => (
                      <div
                        key={gift.id}
                        className={`rounded-xl p-3 border flex items-center justify-between gap-2 ${
                          gift.claimed
                            ? 'bg-slate-900/50 border-white/5 opacity-60'
                            : 'bg-rose-500/10 border-rose-400/35'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white">
                            {gift.fromName} sent{' '}
                            {gift.kind === 'coins'
                              ? `$${gift.amount} Coins`
                              : `${gift.amount}x ${gift.kind}`}
                          </div>
                          {gift.message && (
                            <div className="text-[11px] text-slate-300 truncate">
                              &quot;{gift.message}&quot;
                            </div>
                          )}
                        </div>
                        {gift.claimed ? (
                          <span className="text-[11px] font-bold text-emerald-400 shrink-0">
                            Claimed
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyGiftId === gift.id}
                            onClick={() => void handleClaimGift(gift)}
                            className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold shrink-0"
                          >
                            {busyGiftId === gift.id ? 'Claiming...' : 'Claim'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Account Deletion & Play Store Privacy Compliance */}
              <div className="rounded-2xl bg-slate-800/80 border border-white/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Privacy Policy &amp; Cloud Data Controls</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Your local game stays on your device. Signing in syncs your house level, savings,
                  and neighbor gifts to Firebase Firestore. Live multiplayer rooms only share active
                  position and room chat while connected.
                </p>
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <a
                    href="/privacy"
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-sky-300 font-semibold"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/delete-account"
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-rose-300 font-semibold"
                  >
                    Data Deletion Guide
                  </a>
                </div>

                {user && onDeleteCloudAccount && (
                  <div className="pt-2 border-t border-white/10">
                    {!confirmDeleteCloud ? (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playTap();
                          setConfirmDeleteCloud(true);
                        }}
                        className="w-full py-2 rounded-xl border border-rose-400/40 text-rose-300 hover:bg-rose-500/15 text-xs font-bold inline-flex items-center justify-center gap-1.5"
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
                          className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold"
                        >
                          {deletingCloud ? 'Deleting...' : 'Confirm Permanent Cloud Delete'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingCloud}
                          onClick={() => setConfirmDeleteCloud(false)}
                          className="px-3 py-2 rounded-xl bg-white/10 text-slate-200 text-xs font-bold"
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
