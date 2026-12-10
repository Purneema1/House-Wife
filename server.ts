import 'dotenv/config';
import fs from 'fs';
import http from 'http';
import path from 'path';
import express from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

function createClients() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  const ttsAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return { ai, ttsAi };
}

let cachedClients: ReturnType<typeof createClients> | null = null;
function getClients() {
  if (!cachedClients) {
    cachedClients = createClients();
  }
  return cachedClients;
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('overloaded') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT')
  );
}

async function generateDialogueText(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string
): Promise<string> {
  const attempts: Array<{ model: string; thinking?: boolean }> = [
    { model: 'gemini-4-hydrogen', thinking: true },
    { model: 'gemini-4-hydrogen', thinking: true },
    { model: 'gemini-3.5-flash-lite', thinking: false },
  ];
  let lastErr: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    try {
      const resp = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: attempt.thinking
          ? { systemInstruction, thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
          : { systemInstruction },
      });
      const text = (resp.text ?? '')
        .replace(/[*_#`~]/g, '')
        .replace(/\([^)]*\)/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) return text;
    } catch (err) {
      lastErr = err;
      if (!isTransientError(err) && i === 0) {
        throw err;
      }
      if (i < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 350 * (i + 1)));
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

async function synthesizeSpeechWav(
  ttsAi: GoogleGenAI,
  text: string,
  voiceName: string,
  voiceStyle: string
): Promise<string> {
  const cleanText = sanitizeForTts(text);
  const models = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
  let lastErr: unknown;
  for (const modelName of models) {
    for (let i = 0; i < 2; i++) {
      try {
        const ttsResp = await ttsAi.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: cleanText,
                  speechMetadata: { style: `${voiceStyle}; clear crisp diction at natural speaking speed` },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
          },
        });
        const parts = ttsResp.candidates?.[0]?.content?.parts ?? [];
        const audioBase64 = parts.find((p) => Boolean(p.inlineData?.data))?.inlineData?.data ?? '';
        if (audioBase64) return audioBase64;
        lastErr = new Error('Speech audio was empty from Gemini TTS.');
      } catch (err) {
        lastErr = err;
        if (!isTransientError(err)) break;
      }
      if (i === 0) await new Promise((r) => setTimeout(r, 250));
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
  app.use(express.json({ limit: '6mb' }));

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
      /\b(kasto|chha|cha|khana|khayo|ramro|sanchai|ke|garne|ghar|paisa|mero|timro|tapai|tapai|hunchha|hosh|aaunu|jaanu|kaha|kata|kati|ho|haina|hajur|namaste|didi|bhai|buhari|sathi|khel|gadhi|bato)\b/i.test(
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
          clients.ttsAi,
          replyText,
          requestedVoice,
          voiceStyle
        );
      } catch (err) {
        ttsError = err instanceof Error ? err.message : 'Speech synthesis failed';
      }

      res.json({
        reply: replyText,
        audioBase64,
        mimeType: audioBase64 ? 'audio/wav' : null,
        ttsError,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate AI conversation reply';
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

    try {
      const audioBase64 = await synthesizeSpeechWav(clients.ttsAi, text, voiceName, style);
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Voice generation failed';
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
          const resp = await clients.ai.models.generateContent({
            model: 'gemini-3.5-transcribe',
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: audioBase64,
                  },
                },
                {
                  text: `Transcribe the spoken words accurately${
                    hint ? ` (likely ${hint})` : ''
                  } in Nepali (Devanagari or Romanized Nepali) or English. Return only the spoken text.`,
                },
              ],
            },
          });
          transcript = (resp.text ?? '').trim();
          if (transcript) break;
        } catch (err) {
          lastErr = err;
          if (!isTransientError(err) || i === 1) throw err;
          await new Promise((r) => setTimeout(r, 300));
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
      res.status(500).json({ error: msg });
    }
  });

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
    const distDir = path.resolve(process.cwd(), 'dist');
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
