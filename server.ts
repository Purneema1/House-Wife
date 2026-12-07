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

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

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

    const rawHistory = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const transcript = rawHistory
      .filter((t) => t && (t.role === 'user' || t.role === 'model') && typeof t.text === 'string')
      .map((t) => `${t.role === 'user' ? 'Purnima' : speakerName}: ${t.text.slice(0, 240)}`)
      .join('\n');

    const promptText = transcript
      ? `Recent conversation:\n${transcript}\nPurnima says: "${userMsg}"\nReply as ${speakerName}.`
      : `Purnima says: "${userMsg}"\nReply as ${speakerName}.`;

    const systemInstruction = `You are ${speakerName} (${speakerRole}) inside a cozy neighborhood life game with Purnima and Umesh. ${
      worldContext ? `Current context: ${worldContext}. ` : ''
    }Speak directly to Purnima in 1 to 2 natural, warm, friendly sentences suitable for spoken dialogue (plain text only, no markdown, no emojis, no asterisks). If Purnima writes in Nepali or Romanized Nepali, reply naturally in friendly Romanized Nepali or Nepali matching her language; if she writes in English, reply in warm natural English.`;

    try {
      const textResp = await clients.ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = (textResp.text ?? '').trim();
      if (!replyText) {
        res.status(502).json({ error: 'Received empty dialogue response from Gemini.' });
        return;
      }

      let audioBase64: string | null = null;
      let ttsError: string | null = null;

      try {
        const ttsResp = await clients.ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: replyText,
                  speechMetadata: {
                    style: voiceStyle,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: requestedVoice },
              },
            },
          },
        });

        audioBase64 = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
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
      const ttsResp = await clients.ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text, speechMetadata: { style } }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
        },
      });
      const audioBase64 = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
      if (!audioBase64) {
        res.status(502).json({ error: 'No voice audio returned.' });
        return;
      }
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Voice generation failed';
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
