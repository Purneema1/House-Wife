import { OutfitId, PurnimaAction, RoomId, ShoesId, SunglassesId } from './types';

export type OnlineEmoteId = 'wave' | 'namaste' | 'heart' | 'dance' | 'horn';

export interface OnlinePlayerPresence {
  id: string;
  uid: string | null;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  room: RoomId;
  action: PurnimaAction;
  drivingKind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat' | null;
  outfit: OutfitId;
  shoes: ShoesId;
  sunglasses: SunglassesId;
  houseLevel: number;
  updatedAt: number;
}

export interface OnlineChatMessage {
  id: string;
  senderId: string;
  senderUid: string | null;
  senderName: string;
  text: string;
  ts: number;
}

export interface OnlineEmoteBurst {
  id: string;
  name: string;
  emote: OnlineEmoteId;
  ts: number;
}

export interface LocalPlayerSnapshot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  room: RoomId;
  action: PurnimaAction;
  drivingKind: 'car' | 'motorbike' | 'scooter' | 'plane' | 'helicopter' | 'boat' | null;
  outfit: OutfitId;
  shoes: ShoesId;
  sunglasses: SunglassesId;
  houseLevel: number;
}

export interface MultiplayerCallbacks {
  onStatusChange?: (status: 'disconnected' | 'connecting' | 'connected') => void;
  onInit?: (payload: {
    selfId: string;
    roomId: string;
    players: OnlinePlayerPresence[];
    chatHistory: OnlineChatMessage[];
    onlineCount: number;
  }) => void;
  onPlayersChange?: (players: OnlinePlayerPresence[], onlineCount: number) => void;
  onChatMessage?: (msg: OnlineChatMessage) => void;
  onEmote?: (burst: OnlineEmoteBurst) => void;
}

export function normalizeRoomCode(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 24);
  return cleaned || 'global-valley';
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private intentionallyClosed = false;
  private status: 'disconnected' | 'connecting' | 'connected' = 'disconnected';
  private selfId: string | null = null;
  private roomId = 'global-valley';
  private onlineCount = 0;
  private players = new Map<string, OnlinePlayerPresence>();
  private callbacks: MultiplayerCallbacks = {};
  private identity: {
    uid: string | null;
    name: string;
  } = {
    uid: null,
    name: 'Purnima Guest',
  };
  private latestLocalState: LocalPlayerSnapshot = {
    x: 0,
    y: 0,
    z: 2,
    yaw: 0,
    room: 'living',
    action: 'idle',
    drivingKind: null,
    outfit: 'simple',
    shoes: 'barefoot',
    sunglasses: 'none',
    houseLevel: 1,
  };
  private lastSentAt = 0;

  setCallbacks(callbacks: MultiplayerCallbacks) {
    this.callbacks = callbacks;
  }

  getSelfId() {
    return this.selfId;
  }

  getRoomId() {
    return this.roomId;
  }

  getStatus() {
    return this.status;
  }

  getOnlineCount() {
    return this.onlineCount;
  }

  getRemotePlayers(): OnlinePlayerPresence[] {
    return Array.from(this.players.values()).filter((p) => p.id !== this.selfId);
  }

  updateIdentity(uid: string | null, name: string) {
    this.identity = {
      uid,
      name: name.trim().slice(0, 32) || 'Purnima Player',
    };
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendJoin();
    }
  }

  connect(roomId = 'global-valley') {
    const targetRoom = normalizeRoomCode(roomId);
    const roomChanged = targetRoom !== this.roomId;
    this.roomId = targetRoom;
    this.intentionallyClosed = false;

    if (this.ws && this.ws.readyState === WebSocket.OPEN && !roomChanged) {
      return;
    }

    this.closeSocketOnly();
    this.openSocket();
  }

  disconnect() {
    this.intentionallyClosed = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.closeSocketOnly();
    this.players.clear();
    this.onlineCount = 0;
    this.setStatus('disconnected');
    this.callbacks.onPlayersChange?.([], 0);
  }

  sendState(snapshot: LocalPlayerSnapshot, force = false) {
    this.latestLocalState = snapshot;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const now = performance.now();
    if (!force && now - this.lastSentAt < 85) return;
    this.lastSentAt = now;
    this.ws.send(
      JSON.stringify({
        type: 'state',
        ...snapshot,
      })
    );
  }

  sendChat(text: string): boolean {
    const trimmed = text.trim().slice(0, 140);
    if (!trimmed || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify({ type: 'chat', text: trimmed }));
    return true;
  }

  sendEmote(emote: OnlineEmoteId): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify({ type: 'emote', emote }));
    return true;
  }

  private setStatus(next: 'disconnected' | 'connecting' | 'connected') {
    if (this.status === next) return;
    this.status = next;
    this.callbacks.onStatusChange?.(next);
  }

  private closeSocketOnly() {
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }

  private sendJoin() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: 'join',
        roomId: this.roomId,
        player: {
          uid: this.identity.uid,
          name: this.identity.name,
          ...this.latestLocalState,
        },
      })
    );
  }

  private openSocket() {
    if (typeof window === 'undefined') return;
    this.setStatus('connecting');
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/multiplayer`;
    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.setStatus('connected');
      this.sendJoin();
      if (this.pingTimer !== null) window.clearInterval(this.pingTimer);
      this.pingTimer = window.setInterval(() => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 15000);
    };

    ws.onmessage = (ev) => {
      if (this.ws !== ws) return;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(ev.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      switch (msg.type) {
        case 'init': {
          const selfId = String(msg.selfId ?? '');
          this.selfId = selfId;
          this.roomId = String(msg.roomId ?? this.roomId);
          this.onlineCount = Number(msg.onlineCount ?? 1);
          this.players.clear();
          const list = Array.isArray(msg.players)
            ? (msg.players as OnlinePlayerPresence[])
            : [];
          list.forEach((p) => {
            if (p && p.id) this.players.set(p.id, p);
          });
          const chatHistory = Array.isArray(msg.chatHistory)
            ? (msg.chatHistory as OnlineChatMessage[])
            : [];
          this.callbacks.onInit?.({
            selfId,
            roomId: this.roomId,
            players: this.getRemotePlayers(),
            chatHistory,
            onlineCount: this.onlineCount,
          });
          this.callbacks.onPlayersChange?.(this.getRemotePlayers(), this.onlineCount);
          break;
        }
        case 'player:joined': {
          const p = msg.player as OnlinePlayerPresence | undefined;
          this.onlineCount = Number(msg.onlineCount ?? this.players.size);
          if (p && p.id && !this.players.has(p.id)) {
            this.players.set(p.id, p);
          } else if (p && p.id) {
            this.players.set(p.id, p);
          }
          this.callbacks.onPlayersChange?.(this.getRemotePlayers(), this.onlineCount);
          break;
        }
        case 'player:left': {
          const pid = String(msg.playerId ?? '');
          this.onlineCount = Number(msg.onlineCount ?? Math.max(0, this.players.size - 1));
          if (pid) this.players.delete(pid);
          this.callbacks.onPlayersChange?.(this.getRemotePlayers(), this.onlineCount);
          break;
        }
        case 'player:state': {
          const pid = String(msg.id ?? '');
          if (!pid || pid === this.selfId) break;
          const prev = this.players.get(pid);
          if (prev) {
            this.players.set(pid, {
              ...prev,
              x: Number(msg.x ?? prev.x),
              y: Number(msg.y ?? prev.y),
              z: Number(msg.z ?? prev.z),
              yaw: Number(msg.yaw ?? prev.yaw),
              room: (msg.room as RoomId) ?? prev.room,
              action: (msg.action as PurnimaAction) ?? prev.action,
              drivingKind: (msg.drivingKind as OnlinePlayerPresence['drivingKind']) ?? null,
              outfit: (msg.outfit as OutfitId) ?? prev.outfit,
              shoes: (msg.shoes as ShoesId) ?? prev.shoes,
              sunglasses: (msg.sunglasses as SunglassesId) ?? prev.sunglasses,
              houseLevel: Number(msg.houseLevel ?? prev.houseLevel),
              updatedAt: Date.now(),
            });
          }
          break;
        }
        case 'chat:message': {
          const chatMsg = msg.msg as OnlineChatMessage | undefined;
          if (chatMsg && chatMsg.id) {
            this.callbacks.onChatMessage?.(chatMsg);
          }
          break;
        }
        case 'emote:burst': {
          this.callbacks.onEmote?.({
            id: String(msg.id ?? ''),
            name: String(msg.name ?? 'Player'),
            emote: (msg.emote as OnlineEmoteId) ?? 'wave',
            ts: Number(msg.ts ?? Date.now()),
          });
          break;
        }
        case 'pong': {
          if (typeof msg.onlineCount === 'number') {
            this.onlineCount = msg.onlineCount;
          }
          break;
        }
      }
    };

    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.closeSocketOnly();
      this.setStatus('disconnected');
      if (!this.intentionallyClosed) {
        if (this.reconnectTimer !== null) window.clearTimeout(this.reconnectTimer);
        this.reconnectTimer = window.setTimeout(() => {
          this.reconnectTimer = null;
          if (!this.intentionallyClosed) {
            this.openSocket();
          }
        }, 2500);
      }
    };

    ws.onerror = () => {
      // handled cleanly by onclose reconnect loop
    };
  }
}

export const multiplayerClient = new MultiplayerClient();
