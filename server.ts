import 'dotenv/config';
import fs from 'fs';
import http from 'http';
import path from 'path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

function resolveApiKey(): string {
  const raw = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY') return '';
  return trimmed;
}

function createClients(apiKey: string) {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  // Audio transcription (gemini-3.5-transcribe) and TTS (gemini-3.8-flash-*-tts) require v1beta.
  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return { apiKey, ai, audioAi };
}

let cachedClients: ReturnType<typeof createClients> | null = null;
function getClients() {
  const apiKey = resolveApiKey();
  if (!apiKey) return null;
  if (!cachedClients || cachedClients.apiKey !== apiKey) {
    cachedClients = createClients(apiKey);
  }
  return cachedClients;
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('INTERNAL') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('overloaded') ||
    msg.includes('timed out') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('fetch failed')
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function generateDialogueText(
  ai: GoogleGenAI,
  input: string,
  systemInstruction: string
): Promise<string> {
  const attempts: Array<{ model: string; thinkingLow: boolean; timeoutMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLow: true, timeoutMs: 9500 },
    { model: 'gemini-3.5-flash-lite', thinkingLow: false, timeoutMs: 8000 },
  ];
  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: attempt.model,
          input,
          system_instruction: systemInstruction,
          ...(attempt.thinkingLow ? { generation_config: { thinking_level: 'low' } } : {}),
          store: false,
        }),
        attempt.timeoutMs,
        `Dialogue (${attempt.model})`
      );
      const text = (interaction.output_text ?? '')
        .replace(/[*_#`~]/g, '')
        .replace(/\([^)]*\)/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) return text;
      lastErr = new Error('AI returned an empty reply.');
    } catch (err) {
      lastErr = err;
      const m = err instanceof Error ? err.message : '';
      if (m.includes('API_KEY_INVALID') || m.includes('PERMISSION_DENIED')) {
        throw err;
      }
      if (i < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Failed to generate AI conversation reply');
}

function sanitizeForTts(raw: string): string {
  return raw
    .replace(/[*_#`~]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[।|]+/g, '। ')
    .replace(/\s+/g, ' ')
    .trim();
}

function ensureRiffWavBase64(base64Audio: string, mimeType = ''): string {
  const raw = Buffer.from(base64Audio, 'base64');
  if (raw.length === 0) return '';
  // Already a valid RIFF/WAVE container
  if (
    raw.length >= 12 &&
    raw[0] === 0x52 && // 'R'
    raw[1] === 0x49 && // 'I'
    raw[2] === 0x46 && // 'F'
    raw[3] === 0x46 && // 'F'
    raw[8] === 0x57 && // 'W'
    raw[9] === 0x41 && // 'A'
    raw[10] === 0x56 && // 'V'
    raw[11] === 0x45 // 'E'
  ) {
    return base64Audio;
  }
  // Wrap headerless 16-bit mono PCM (e.g. audio/L16;rate=24000) in a standard 44-byte RIFF WAV header
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(96000, Number(rateMatch[1]))) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + raw.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(raw.length, 40);
  return Buffer.concat([header, raw]).toString('base64');
}

async function synthesizeSpeechWav(
  audioAi: GoogleGenAI,
  text: string,
  voiceName: string,
  voiceStyle: string,
  preferEnglish = false
): Promise<string> {
  const cleanText = sanitizeForTts(text) || text.trim();
  if (!cleanText) {
    throw new Error('Empty text for speech synthesis.');
  }
  const attempts: Array<{
    model: string;
    withStyle: boolean;
    withLanguage: boolean;
    timeoutMs: number;
  }> = [
    {
      model: 'gemini-3.8-flash-lite-tts',
      withStyle: true,
      withLanguage: preferEnglish,
      timeoutMs: 11000,
    },
    {
      model: 'gemini-3.8-flash-tts',
      withStyle: true,
      withLanguage: false,
      timeoutMs: 11000,
    },
    {
      model: 'gemini-3.8-flash-lite-tts',
      withStyle: false,
      withLanguage: false,
      timeoutMs: 9000,
    },
  ];
  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      const stylePrompt = `${voiceStyle}; clear crisp diction at natural conversational speed`;
      const inputBlock = attempt.withStyle
        ? [
            {
              type: 'text' as const,
              text: cleanText,
              annotations: [
                {
                  type: 'speech_metadata' as const,
                  style: stylePrompt,
                },
              ],
            },
          ]
        : cleanText;

      const interaction = await withTimeout(
        audioAi.interactions.create({
          model: attempt.model,
          input: inputBlock,
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              attempt.withLanguage
                ? { language: 'en-US', voice: voiceName }
                : { voice: voiceName },
            ],
          },
          store: false,
        }),
        attempt.timeoutMs,
        `TTS (${attempt.model})`
      );

      const audio = interaction.output_audio;
      if (audio?.data) {
        const wavBase64 = ensureRiffWavBase64(audio.data, audio.mime_type ?? 'audio/wav');
        if (wavBase64) return wavBase64;
      }
      lastErr = new Error('Speech audio was empty from Gemini TTS.');
    } catch (err) {
      lastErr = err;
      const m = err instanceof Error ? err.message : '';
      if (m.includes('API_KEY_INVALID') || m.includes('PERMISSION_DENIED')) {
        break;
      }
      if (!isTransientError(err) && i === attempts.length - 1) {
        break;
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Speech synthesis failed');
}

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(getClients()),
      mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    });
  });

  app.post('/api/chat-voice', async (req, res) => {
    const clients = getClients();
    if (!clients) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      speakerName?: string;
      speakerRole?: string;
      voiceName?: string;
      voiceStyle?: string;
      message?: string;
      languageHint?: string;
      history?: ChatTurn[];
      worldContext?: string;
    };

    const userMsg = typeof body.message === 'string' ? body.message.trim().slice(0, 400) : '';
    if (!userMsg) {
      res.status(400).json({ error: 'Please enter a message to say.' });
      return;
    }

    const speakerName =
      typeof body.speakerName === 'string' ? body.speakerName.trim().slice(0, 40) : 'Umesh';
    const speakerRole =
      typeof body.speakerRole === 'string'
        ? body.speakerRole.trim().slice(0, 220)
        : 'Warm, caring family member in the neighborhood';
    const requestedVoice =
      typeof body.voiceName === 'string' && ALLOWED_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const voiceStyle =
      typeof body.voiceStyle === 'string'
        ? body.voiceStyle.trim().slice(0, 120)
        : 'Warm, friendly, natural conversational tone';
    const worldContext =
      typeof body.worldContext === 'string' ? body.worldContext.trim().slice(0, 260) : '';
    const langHint = typeof body.languageHint === 'string' ? body.languageHint : 'ne-NP';

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const transcript = rawHistory
      .filter((t) => t && (t.role === 'user' || t.role === 'model') && typeof t.text === 'string')
      .map((t) => `${t.role === 'user' ? 'Purnima' : speakerName}: ${t.text.slice(0, 240)}`)
      .join('\n');

    const promptText = transcript
      ? `Recent conversation:\n${transcript}\nPurnima says: "${userMsg}"\nReply as ${speakerName}.`
      : `Purnima says: "${userMsg}"\nReply as ${speakerName}.`;

    const hasDevanagari = /[\u0900-\u097F]/.test(userMsg);
    const hasRomanNepaliHint =
      /\b(kasto|chha|cha|khana|khayo|ramro|sanchai|ke|garne|ghar|paisa|mero|timro|tapai|hunchha|hosh|aaunu|jaanu|kaha|kata|kati|ho|haina|hajur|namaste|didi|bhai|buhari|sathi|khel|gadhi|bato)\b/i.test(
        userMsg
      );
    const preferNepali = hasDevanagari || hasRomanNepaliHint || langHint === 'ne-NP';

    const systemInstruction = `You are ${speakerName} (${speakerRole}) talking directly with Purnima in a cozy Nepali family & neighborhood life game. ${
      worldContext ? `Current situation: ${worldContext}. ` : ''
    }Speak directly in 1 to 2 short, warm, clear spoken sentences (under 24 words total). ${
      preferNepali
        ? 'IMPORTANT: Because Purnima is conversing in Nepali (even if typed in Roman Nepali letters), write your Nepali reply ONLY in simple, clear Nepali Devanagari script (सरल, स्वाभाविक र मीठो नेपाली देवनागरी लिपिमा) using everyday spoken Nepali words and clear punctuation so voice synthesis pronounces every word accurately! Do NOT output Romanized English-letter Nepali.'
        : 'Reply in warm, clear natural English.'
    } Never include markdown symbols, asterisks, hashtags, emojis, brackets, or speaker prefixes.`;

    try {
      const replyText = await generateDialogueText(clients.ai, promptText, systemInstruction);

      let audioBase64: string | null = null;
      let ttsError: string | null = null;

      try {
        audioBase64 = await synthesizeSpeechWav(
          clients.audioAi,
          replyText,
          requestedVoice,
          voiceStyle,
          !preferNepali
        );
      } catch (err) {
        ttsError = err instanceof Error ? err.message : 'Speech synthesis failed';
        console.warn('[chat-voice] TTS fallback:', ttsError);
      }

      res.json({
        reply: replyText,
        audioBase64,
        mimeType: audioBase64 ? 'audio/wav' : null,
        ttsError,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate AI conversation reply';
      console.error('[chat-voice] Dialogue error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/tts', async (req, res) => {
    const clients = getClients();
    if (!clients) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const body = req.body as { text?: string; voiceName?: string; voiceStyle?: string };
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 400) : '';
    if (!text) {
      res.status(400).json({ error: 'Missing text for TTS.' });
      return;
    }
    const voiceName =
      typeof body.voiceName === 'string' && ALLOWED_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const style =
      typeof body.voiceStyle === 'string'
        ? body.voiceStyle.trim().slice(0, 120)
        : 'Warm natural conversational voice';
    const hasDevanagari = /[\u0900-\u097F]/.test(text);

    try {
      const audioBase64 = await synthesizeSpeechWav(
        clients.audioAi,
        text,
        voiceName,
        style,
        !hasDevanagari
      );
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Voice generation failed';
      console.error('[tts] Error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/transcribe-voice', async (req, res) => {
    const clients = getClients();
    if (!clients) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const body = req.body as {
      audioBase64?: string;
      mimeType?: string;
      languageHint?: string;
      langHint?: string;
    };
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const rawMime = typeof body.mimeType === 'string' ? body.mimeType.split(';')[0].trim() : 'audio/webm';
    const allowedMimes = new Set([
      'audio/webm',
      'audio/mp4',
      'audio/ogg',
      'audio/wav',
      'audio/mp3',
      'audio/mpeg',
    ]);
    const mimeType = allowedMimes.has(rawMime) ? rawMime : 'audio/webm';
    const hint = (body.languageHint ?? body.langHint ?? '').trim();

    if (!audioBase64) {
      res.status(400).json({ error: 'No audio recording provided.' });
      return;
    }

    try {
      let transcript = '';
      let lastErr: unknown;
      for (let i = 0; i < 2; i++) {
        try {
          const interaction = await withTimeout(
            clients.audioAi.interactions.create({
              model: 'gemini-3.5-transcribe',
              input: [
                {
                  type: 'audio',
                  data: audioBase64,
                  mime_type: mimeType,
                },
                {
                  type: 'text',
                  text: `Transcribe the spoken words accurately${
                    hint ? ` (likely ${hint})` : ''
                  } in Nepali (Devanagari or Romanized Nepali) or English. Return only the spoken text.`,
                },
              ],
              store: false,
            }),
            12000,
            'Voice transcription'
          );
          transcript = (interaction.output_text ?? '').trim();
          if (transcript) break;
        } catch (err) {
          lastErr = err;
          if (!isTransientError(err) || i === 1) throw err;
          await new Promise((r) => setTimeout(r, 200));
        }
      }
      if (!transcript && lastErr) throw lastErr;
      if (!transcript) {
        res.status(422).json({ error: 'Could not hear clear speech. Please speak closer and try again.' });
        return;
      }
      res.json({ transcript });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Audio transcription failed';
      console.error('[transcribe-voice] Error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (res.headersSent) {
        next(err);
        return;
      }
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : typeof (err as { statusCode?: unknown })?.statusCode === 'number'
            ? (err as { statusCode: number }).statusCode
            : 500;
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Unexpected server error occurred.';
      if (req.path.startsWith('/api') || req.originalUrl.startsWith('/api')) {
        res.status(status).json({ error: msg });
        return;
      }
      res.status(status).send(msg);
    }
  );

  const httpServer = http.createServer(app);

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distFromCwd = path.resolve(process.cwd(), 'dist');
    const distDir = fs.existsSync(distFromCwd)
      ? distFromCwd
      : path.resolve(import.meta.dirname || process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
