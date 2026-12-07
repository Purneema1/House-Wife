import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { sound } from '../game/sound';

export interface ChatTarget {
  id: string;
  speakerName: string;
  shortLabel?: string;
  speakerRole: string;
  houseTitle?: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  voiceStyle: string;
  starterPrompts: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  audioBase64?: string | null;
  mimeType?: string | null;
  ttsError?: string | null;
}

interface AiChatModalProps {
  target: ChatTarget;
  allTargets: ChatTarget[];
  onSelectTarget: (target: ChatTarget) => void;
  worldContext: string;
  soundEnabled: boolean;
  onClose: () => void;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const AiChatModal: React.FC<AiChatModalProps> = ({
  target,
  allTargets,
  onSelectTarget,
  worldContext,
  soundEnabled,
  onClose,
}) => {
  const [historyByTarget, setHistoryByTarget] = useState<Record<string, ChatMessage[]>>({});
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speechLang, setSpeechLang] = useState<'ne-NP' | 'en-US'>('ne-NP');

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const sendLatestRef = useRef<(rawText: string) => Promise<void>>(async () => {});

  const messages = historyByTarget[target.id] ?? [];

  const speechRecCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as {
          SpeechRecognition?: new () => SpeechRecLike;
          webkitSpeechRecognition?: new () => SpeechRecLike;
        }).SpeechRecognition ??
        (window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecLike;
        }).webkitSpeechRecognition)
      : undefined;

  useEffect(() => {
    return () => {
      sound.stopVoiceAudio();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length, sending, target.id]);

  const playAndTrackVoice = async (msgId: string, base64: string, mimeType = 'audio/wav') => {
    if (!soundEnabled || !base64) return;
    setSpeakingId(msgId);
    try {
      await sound.playVoiceBase64(base64, mimeType);
    } finally {
      setSpeakingId((prev) => (prev === msgId ? null : prev));
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const currentTarget = target;
    const prevMessages = historyByTarget[currentTarget.id] ?? [];

    sound.unlockAudio();
    sound.playTap();
    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setHistoryByTarget((prev) => ({
      ...prev,
      [currentTarget.id]: [...(prev[currentTarget.id] ?? []), userMsg],
    }));
    setInputText('');
    setSending(true);

    try {
      const resp = await fetch('/api/chat-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          speakerName: currentTarget.speakerName,
          speakerRole: currentTarget.speakerRole,
          voiceName: currentTarget.voiceName,
          voiceStyle: currentTarget.voiceStyle,
          message: trimmed,
          history: prevMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          worldContext,
        }),
      });

      const data = (await resp.json()) as {
        reply?: string;
        audioBase64?: string | null;
        mimeType?: string | null;
        ttsError?: string | null;
        error?: string;
      };

      if (!resp.ok || !data.reply) {
        throw new Error(data.error || `Server returned ${resp.status}`);
      }

      const modelMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.reply,
        audioBase64: data.audioBase64 ?? null,
        mimeType: data.mimeType ?? 'audio/wav',
        ttsError: data.ttsError ?? null,
      };
      setHistoryByTarget((prev) => ({
        ...prev,
        [currentTarget.id]: [...(prev[currentTarget.id] ?? []), modelMsg],
      }));

      if (soundEnabled && data.audioBase64) {
        await playAndTrackVoice(modelMsg.id, data.audioBase64, data.mimeType || 'audio/wav');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI conversation server.');
    } finally {
      setSending(false);
    }
  };

  sendLatestRef.current = sendMessage;

  const handleReplayVoice = async (msg: ChatMessage) => {
    sound.unlockAudio();
    if (!soundEnabled) {
      setErrorMsg('Sound is muted. Turn on sound in the top bar or settings to hear AI voice.');
      return;
    }
    setErrorMsg(null);
    if (msg.audioBase64) {
      await playAndTrackVoice(msg.id, msg.audioBase64, msg.mimeType || 'audio/wav');
      return;
    }
    setReplayingId(msg.id);
    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.text,
          voiceName: target.voiceName,
          voiceStyle: target.voiceStyle,
        }),
      });
      const data = (await resp.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!resp.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice audio unavailable.');
      }
      setHistoryByTarget((prev) => ({
        ...prev,
        [target.id]: (prev[target.id] ?? []).map((m) =>
          m.id === msg.id ? { ...m, audioBase64: data.audioBase64, mimeType: data.mimeType } : m
        ),
      }));
      await playAndTrackVoice(msg.id, data.audioBase64, data.mimeType || 'audio/wav');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Voice playback failed.');
    } finally {
      setReplayingId(null);
    }
  };

  const toggleMic = () => {
    if (!speechRecCtor) return;
    sound.unlockAudio();
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    try {
      sound.stopVoiceAudio();
      const rec = new speechRecCtor();
      rec.lang = speechLang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (evt) => {
        const spoken = evt.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) {
          void sendLatestRef.current(spoken);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-600/90 via-sky-600/90 to-emerald-600/80 border-b border-white/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base leading-tight truncate">
                {target.speakerName}
              </div>
              <div className="text-[11px] text-sky-100/90 truncate">
                {target.houseTitle
                  ? `${target.houseTitle} · AI Voice`
                  : 'Husband & Wife · AI Voice Talk'}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              sound.stopVoiceAudio();
              sound.playTap();
              onClose();
            }}
            aria-label="Close AI Voice Chat"
            className="w-9 h-9 rounded-xl bg-black/25 hover:bg-black/40 flex items-center justify-center text-white transition active:scale-95 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Character Switcher: Talk with Husband Umesh & Neighbors anytime */}
        <div className="px-3 py-2 bg-slate-950/80 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto game-scroll">
          {allTargets.map((item) => {
            const active = item.id === target.id;
            return (
              <button
                key={item.id}
                disabled={sending}
                onClick={() => {
                  sound.stopVoiceAudio();
                  sound.playTap();
                  setErrorMsg(null);
                  onSelectTarget(item);
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition shrink-0 border ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-200 shadow'
                    : 'bg-white/10 hover:bg-white/15 text-slate-200 border-white/10'
                }`}
              >
                {item.shortLabel ?? item.speakerName}
              </button>
            );
          })}
        </div>

        {/* Starter Prompts */}
        <div className="px-3.5 py-2 bg-slate-950/45 border-b border-white/10 flex flex-wrap gap-1.5">
          {target.starterPrompts.map((prompt) => (
            <button
              key={prompt}
              disabled={sending}
              onClick={() => sendMessage(prompt)}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-sky-500/30 border border-white/15 text-[11px] font-medium text-sky-100 transition disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Message List */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto game-scroll p-4 space-y-3 min-h-[190px]">
          {messages.length === 0 && (
            <div className="text-center py-5 px-3 rounded-2xl bg-white/5 border border-white/10 text-slate-300 text-xs space-y-2">
              <div className="font-display font-semibold text-sm text-amber-300">
                Talk with {target.speakerName} (AI Voice)
              </div>
              <p className="text-slate-300/90 leading-relaxed">
                {speechRecCtor
                  ? 'Tap the Mic button to speak directly, or tap a starter prompt / type below.'
                  : 'Tap a starter prompt or type in Nepali or English below.'}{' '}
                {target.speakerName} replies aloud with real AI voice!
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSpeakingNow = speakingId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className="text-[10px] font-semibold text-slate-400 mb-1 px-1">
                  {isUser ? 'Purnima' : target.speakerName}
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow ${
                    isUser
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-br-sm'
                      : 'bg-slate-800 border border-white/15 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  {!isUser && (
                    <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleReplayVoice(msg)}
                        disabled={replayingId === msg.id}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300 hover:text-sky-200 disabled:opacity-50"
                      >
                        {replayingId === msg.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Volume2
                            className={`w-3.5 h-3.5 ${isSpeakingNow ? 'text-emerald-400 animate-pulse' : ''}`}
                          />
                        )}
                        <span>
                          {isSpeakingNow
                            ? 'Speaking...'
                            : msg.audioBase64
                              ? 'Play AI Voice'
                              : 'Generate Voice'}
                        </span>
                      </button>
                      {msg.ttsError && (
                        <span className="text-[10px] text-amber-300 truncate max-w-[160px]">
                          Voice unavailable
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-sky-300 px-1 py-1">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{target.speakerName} is replying with AI voice...</span>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="mx-3.5 mb-2 px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(inputText);
          }}
          className="p-3 bg-slate-950/75 border-t border-white/15 flex items-center gap-1.5 sm:gap-2"
        >
          {speechRecCtor && (
            <>
              <button
                type="button"
                onClick={() => setSpeechLang((l) => (l === 'ne-NP' ? 'en-US' : 'ne-NP'))}
                title="Switch voice recognition language (Nepali / English)"
                className="h-10 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-amber-300 shrink-0"
              >
                {speechLang === 'ne-NP' ? 'NE' : 'EN'}
              </button>
              <button
                type="button"
                onClick={toggleMic}
                disabled={sending}
                aria-label={listening ? 'Stop voice input' : 'Speak directly to AI'}
                title={listening ? 'Listening... speak now' : 'Tap & Speak'}
                className={`h-10 px-3 rounded-xl flex items-center gap-1.5 border font-bold text-xs transition shrink-0 ${
                  listening
                    ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                    : 'bg-sky-500/25 hover:bg-sky-500/35 border-sky-400/40 text-sky-200'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden sm:inline">{listening ? 'Listening' : 'Speak'}</span>
              </button>
            </>
          )}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Bolnuhos ${target.speakerName} sanga...`}
            maxLength={350}
            className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-slate-800 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            aria-label="Send message"
            className="h-10 px-3.5 sm:px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition active:scale-95 shrink-0"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
