import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Square,
  Volume2,
  VolumeX,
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
  onEnableSound?: () => void;
  onToggleSound?: () => void;
  onClose: () => void;
}

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e?: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mt of candidates) {
    if (MediaRecorder.isTypeSupported(mt)) return mt;
  }
  return '';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const idx = res.indexOf(',');
      if (idx >= 0) resolve(res.slice(idx + 1));
      else reject(new Error('Failed to encode audio recording.'));
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording.'));
    reader.readAsDataURL(blob);
  });
}

async function parseApiJson<T>(resp: Response): Promise<T> {
  const raw = await resp.text();
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error(`Empty response from server (HTTP ${resp.status}). Please try again.`);
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const looksLikeHtml = trimmed.startsWith('<');
    throw new Error(
      looksLikeHtml
        ? `Voice server is busy right now (HTTP ${resp.status}). Please tap Send again.`
        : `Invalid response from voice server (HTTP ${resp.status}). Please try again.`
    );
  }
}

async function postJsonWithTimeout<T>(
  url: string,
  payload: unknown,
  timeoutMs = 38000
): Promise<{ resp: Response; data: T }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await parseApiJson<T>(resp);
    return { resp, data };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('AI voice request timed out. Please try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export const AiChatModal: React.FC<AiChatModalProps> = ({
  target,
  allTargets,
  onSelectTarget,
  worldContext,
  soundEnabled,
  onEnableSound,
  onToggleSound,
  onClose,
}) => {
  const [historyByTarget, setHistoryByTarget] = useState<Record<string, ChatMessage[]>>({});
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [replayingId, setReplayingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [speechLang, setSpeechLang] = useState<'ne-NP' | 'en-US'>('ne-NP');

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordStopTimerRef = useRef<number | null>(null);
  const sendLatestRef = useRef<(rawText: string) => Promise<void>>(async () => {});

  const messages = historyByTarget[target.id] ?? [];

  const canMediaRecord =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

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

  const hasMicSupport = canMediaRecord || Boolean(speechRecCtor);

  const stopMicHardware = () => {
    if (recordStopTimerRef.current) {
      window.clearTimeout(recordStopTimerRef.current);
      recordStopTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
      mediaStreamRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    return () => {
      sound.stopVoiceAudio();
      stopMicHardware();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length, sending, transcribing, target.id]);

  const playAndTrackVoice = async (
    msgId: string,
    base64: string,
    mimeType = 'audio/wav',
    forcePlay = false
  ) => {
    if ((!soundEnabled && !forcePlay) || !base64) return;
    setSpeakingId(msgId);
    try {
      await sound.playVoiceBase64(base64, mimeType, forcePlay);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Audio blocked by browser — tap "Play AI Voice" to listen.'
      );
    } finally {
      setSpeakingId((prev) => (prev === msgId ? null : prev));
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const currentTarget = target;
    const prevMessages = historyByTarget[currentTarget.id] ?? [];

    sound.unlockAudio(true);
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
      const { resp, data } = await postJsonWithTimeout<{
        reply?: string;
        audioBase64?: string | null;
        mimeType?: string | null;
        ttsError?: string | null;
        error?: string;
      }>('/api/chat-voice', {
        speakerName: currentTarget.speakerName,
        speakerRole: currentTarget.speakerRole,
        voiceName: currentTarget.voiceName,
        voiceStyle: currentTarget.voiceStyle,
        message: trimmed,
        languageHint: speechLang,
        history: prevMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        worldContext,
      });

      if (!resp.ok || !data.reply) {
        throw new Error(data.error || `Server returned ${resp.status}`);
      }

      let resolvedAudio = data.audioBase64 ?? null;
      let resolvedMime = data.mimeType || 'audio/wav';
      let resolvedTtsErr = data.ttsError ?? null;

      if (soundEnabled && !resolvedAudio) {
        try {
          const ttsRetry = await postJsonWithTimeout<{
            audioBase64?: string;
            mimeType?: string;
            error?: string;
          }>(
            '/api/tts',
            {
              text: data.reply,
              voiceName: currentTarget.voiceName,
              voiceStyle: currentTarget.voiceStyle,
            },
            20000
          );
          if (ttsRetry.resp.ok && ttsRetry.data.audioBase64) {
            resolvedAudio = ttsRetry.data.audioBase64;
            resolvedMime = ttsRetry.data.mimeType || 'audio/wav';
            resolvedTtsErr = null;
          } else if (ttsRetry.data.error) {
            resolvedTtsErr = ttsRetry.data.error;
          }
        } catch (retryErr) {
          if (retryErr instanceof Error && retryErr.message) {
            resolvedTtsErr = retryErr.message;
          }
        }
      }

      const modelMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.reply,
        audioBase64: resolvedAudio,
        mimeType: resolvedMime,
        ttsError: resolvedTtsErr,
      };
      setHistoryByTarget((prev) => ({
        ...prev,
        [currentTarget.id]: [...(prev[currentTarget.id] ?? []), modelMsg],
      }));

      if (soundEnabled) {
        sound.unlockAudio(true);
        if (resolvedAudio) {
          await playAndTrackVoice(modelMsg.id, resolvedAudio, resolvedMime, true);
        } else {
          setSpeakingId(modelMsg.id);
          await sound.speakTextFallback(data.reply, speechLang);
          setSpeakingId((prev) => (prev === modelMsg.id ? null : prev));
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI conversation server.');
    } finally {
      setSending(false);
    }
  };

  sendLatestRef.current = sendMessage;

  const handleReplayVoice = async (msg: ChatMessage) => {
    sound.unlockAudio(true);
    if (!soundEnabled) {
      sound.enabled = true;
      onEnableSound?.();
    }
    setErrorMsg(null);
    if (msg.audioBase64) {
      await playAndTrackVoice(msg.id, msg.audioBase64, msg.mimeType || 'audio/wav', true);
      return;
    }
    setReplayingId(msg.id);
    try {
      const { resp, data } = await postJsonWithTimeout<{
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      }>('/api/tts', {
        text: msg.text,
        voiceName: target.voiceName,
        voiceStyle: target.voiceStyle,
      });
      if (!resp.ok || !data.audioBase64) {
        throw new Error(data.error || 'Voice audio unavailable.');
      }
      setHistoryByTarget((prev) => ({
        ...prev,
        [target.id]: (prev[target.id] ?? []).map((m) =>
          m.id === msg.id
            ? { ...m, audioBase64: data.audioBase64, mimeType: data.mimeType, ttsError: null }
            : m
        ),
      }));
      await playAndTrackVoice(msg.id, data.audioBase64, data.mimeType || 'audio/wav', true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Voice playback failed.');
    } finally {
      setReplayingId(null);
    }
  };

  const startWebSpeechFallback = () => {
    if (!speechRecCtor) {
      setErrorMsg('Microphone speech input is not available on this browser.');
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
      rec.onerror = (ev) => {
        setListening(false);
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          setErrorMsg('Microphone permission denied. Allow mic access in browser settings.');
        } else {
          setErrorMsg('Voice input could not capture speech. Please type or try again.');
        }
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setErrorMsg('Microphone could not start. Please type your message.');
    }
  };

  const toggleMic = async () => {
    if (!hasMicSupport || transcribing || sending) return;
    sound.unlockAudio(true);
    setErrorMsg(null);

    if (listening) {
      setListening(false);
      if (recordStopTimerRef.current) {
        window.clearTimeout(recordStopTimerRef.current);
        recordStopTimerRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        return;
      }
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      return;
    }

    if (canMediaRecord) {
      try {
        sound.stopVoiceAudio();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const preferredMime = pickRecorderMimeType();
        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        recorder.ondataavailable = (evt) => {
          if (evt.data && evt.data.size > 0) chunks.push(evt.data);
        };

        recorder.onstop = async () => {
          if (recordStopTimerRef.current) {
            window.clearTimeout(recordStopTimerRef.current);
            recordStopTimerRef.current = null;
          }
          setListening(false);
          stream.getTracks().forEach((tr) => tr.stop());
          if (mediaStreamRef.current === stream) mediaStreamRef.current = null;
          if (mediaRecorderRef.current === recorder) mediaRecorderRef.current = null;

          const rawType = (recorder.mimeType || preferredMime || 'audio/webm').split(';')[0];
          const blob = new Blob(chunks, { type: rawType });
          if (blob.size < 450) {
            setErrorMsg('No voice detected. Tap Speak, talk clearly, then tap Stop.');
            return;
          }

          setTranscribing(true);
          try {
            const audioBase64 = await blobToBase64(blob);
            const { resp, data } = await postJsonWithTimeout<{
              transcript?: string;
              error?: string;
            }>('/api/transcribe-voice', {
              audioBase64,
              mimeType: rawType,
              languageHint: speechLang === 'ne-NP' ? 'Nepali' : 'English',
            });
            if (!resp.ok) {
              throw new Error(data.error || `Transcription error (${resp.status})`);
            }
            const spoken = data.transcript?.trim() ?? '';
            if (!spoken) {
              setErrorMsg('Could not hear clear words. Please speak again or type.');
            } else {
              void sendLatestRef.current(spoken);
            }
          } catch (err) {
            setErrorMsg(
              err instanceof Error ? err.message : 'Unable to transcribe voice recording.'
            );
          } finally {
            setTranscribing(false);
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start();
        setListening(true);
        recordStopTimerRef.current = window.setTimeout(() => {
          if (recorder.state !== 'inactive') {
            recorder.stop();
          }
        }, 9000);
        return;
      } catch (err) {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((tr) => tr.stop());
          mediaStreamRef.current = null;
        }
        if (
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' || err.name === 'SecurityError')
        ) {
          setErrorMsg('Microphone permission denied. Please allow mic access in browser settings.');
          return;
        }
        // Try Web SpeechRecognition fallback if MediaRecorder fails for another reason
        startWebSpeechFallback();
        return;
      }
    }

    startWebSpeechFallback();
  };

  return (
    <div
      onPointerDown={() => sound.unlockAudio(true)}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/90 p-2 sm:p-4"
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-600/90 via-sky-600/90 to-emerald-600/80 border-b border-white/15 flex items-center justify-between gap-2">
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
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                sound.unlockAudio(true);
                if (!soundEnabled) {
                  sound.enabled = true;
                  onEnableSound?.();
                  sound.playTap();
                } else {
                  sound.stopVoiceAudio();
                  onToggleSound?.();
                }
              }}
              aria-label={soundEnabled ? 'Mute AI Voice' : 'Unmute AI Voice'}
              className={`h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition active:scale-95 border ${
                soundEnabled
                  ? 'bg-emerald-500/25 border-emerald-300/50 text-emerald-100'
                  : 'bg-rose-500/80 border-rose-200 text-white animate-pulse'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden xs:inline">{soundEnabled ? 'Voice On' : 'Muted'}</span>
            </button>
            <button
              onClick={() => {
                sound.stopVoiceAudio();
                stopMicHardware();
                sound.playTap();
                onClose();
              }}
              aria-label="Close AI Voice Chat"
              className="w-9 h-9 rounded-xl bg-black/25 hover:bg-black/40 flex items-center justify-center text-white transition active:scale-95 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Unmute notice if game sound was muted */}
        {!soundEnabled && (
          <button
            type="button"
            onClick={() => {
              sound.enabled = true;
              sound.unlockAudio(true);
              sound.playTap();
              onEnableSound?.();
            }}
            className="px-3.5 py-2 bg-amber-500/25 hover:bg-amber-500/35 border-b border-amber-400/35 text-amber-100 text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            <VolumeX className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Game sound is muted — tap here to unmute &amp; hear AI voice</span>
          </button>
        )}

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
                {hasMicSupport
                  ? 'Tap Speak to talk with your voice, or tap a starter prompt / type below.'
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
                        <span
                          title={msg.ttsError}
                          className="text-[10px] text-amber-300 truncate max-w-[170px]"
                        >
                          {msg.ttsError}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {transcribing && (
            <div className="flex items-center gap-2 text-xs text-amber-300 px-1 py-1">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Listening &amp; transcribing your voice...</span>
            </div>
          )}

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
          {hasMicSupport && (
            <>
              <button
                type="button"
                onClick={() => setSpeechLang((l) => (l === 'ne-NP' ? 'en-US' : 'ne-NP'))}
                title="Switch voice language (Nepali / English)"
                className="h-10 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-amber-300 shrink-0"
              >
                {speechLang === 'ne-NP' ? 'NE' : 'EN'}
              </button>
              <button
                type="button"
                onClick={() => {
                  void toggleMic();
                }}
                disabled={sending || transcribing}
                aria-label={listening ? 'Stop and send voice' : 'Speak directly to AI'}
                title={listening ? 'Recording... tap to stop & send' : 'Tap to Speak'}
                className={`h-10 px-3 rounded-xl flex items-center gap-1.5 border font-bold text-xs transition shrink-0 ${
                  listening
                    ? 'bg-rose-500 border-rose-300 text-white animate-pulse'
                    : 'bg-sky-500/25 hover:bg-sky-500/35 border-sky-400/40 text-sky-200'
                }`}
              >
                {listening ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : transcribing ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {listening ? 'Stop' : transcribing ? '...' : 'Speak'}
                </span>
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
