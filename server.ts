import 'dotenv/config';
import fs from 'fs';
import http from 'http';
import path from 'path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { WebSocket, WebSocketServer } from 'ws';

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

  app.get('/api/online-stats', (_req, res) => {
    res.json(getOnlineStatsSnapshot());
  });

  // --- Real-Money Diamond Top-Ups via Stripe Checkout (server-verified) ---
  interface ServerDiamondPack {
    id: 'pack_starter' | 'pack_popular' | 'pack_royal' | 'pack_maharani';
    name: string;
    diamonds: number;
    bonusDiamonds: number;
    priceUsdCents: number;
    displayPrice: string;
    badge?: string;
    tagline: string;
  }

  const SERVER_DIAMOND_PACKS: ServerDiamondPack[] = [
    {
      id: 'pack_starter',
      name: 'Starter Sparkle',
      diamonds: 50,
      bonusDiamonds: 0,
      priceUsdCents: 99,
      displayPrice: '$0.99',
      tagline: 'Great for your first luxury shades or royal jutti',
    },
    {
      id: 'pack_popular',
      name: 'Popular Pouch',
      diamonds: 160,
      bonusDiamonds: 30,
      priceUsdCents: 249,
      displayPrice: '$2.49',
      badge: 'POPULAR',
      tagline: '130 + 30 bonus diamonds for a complete royal outfit',
    },
    {
      id: 'pack_royal',
      name: 'Royal Vault',
      diamonds: 400,
      bonusDiamonds: 100,
      priceUsdCents: 499,
      displayPrice: '$4.99',
      badge: 'BEST VALUE',
      tagline: '300 + 100 bonus diamonds for bridal & luxury sets',
    },
    {
      id: 'pack_maharani',
      name: 'Maharani Treasure',
      diamonds: 950,
      bonusDiamonds: 250,
      priceUsdCents: 999,
      displayPrice: '$9.99',
      badge: 'MAX BONUS',
      tagline: '700 + 250 bonus diamonds to unlock every premium look',
    },
  ];

  const DIAMOND_PACK_MAP = new Map<string, ServerDiamondPack>(
    SERVER_DIAMOND_PACKS.map((p) => [p.id, p])
  );
  const redeemedStripeSessions = new Set<string>();
  const STRIPE_SESSION_ID_RE = /^cs_(test|live)_[A-Za-z0-9_]{8,160}$/;

  function resolveStripeSecretKey(): string {
    const raw = (process.env.STRIPE_SECRET_KEY || '').trim();
    if (!raw || raw.startsWith('MY_STRIPE') || raw === 'sk_test_...' || raw === 'sk_live_...') {
      return '';
    }
    return raw;
  }

  function resolveSafeBaseUrl(req: express.Request): string | null {
    const envUrl = (process.env.APP_URL || '').trim();
    if (envUrl && envUrl !== 'MY_APP_URL') {
      try {
        const parsed = new URL(envUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin;
        }
      } catch {
        // Fall back to request host
      }
    }
    const host = (req.get('host') || '').trim();
    if (!host || !/^[A-Za-z0-9.:-]+$/.test(host)) return null;
    const proto = req.protocol === 'https' ? 'https' : 'http';
    return `${proto}://${host}`;
  }

  app.get('/api/payments/config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      stripeConfigured: Boolean(resolveStripeSecretKey()),
      currency: 'usd',
      packs: SERVER_DIAMOND_PACKS,
    });
  });

  app.post('/api/payments/create-checkout-session', async (req, res) => {
    const stripeKey = resolveStripeSecretKey();
    if (!stripeKey) {
      res.status(503).json({
        error:
          'Live payment gateway is not configured yet. Add STRIPE_SECRET_KEY in Settings > Secrets to enable real-money Diamond purchases.',
      });
      return;
    }

    const packId = typeof req.body?.packId === 'string' ? req.body.packId.trim() : '';
    const pack = DIAMOND_PACK_MAP.get(packId);
    if (!pack) {
      res.status(400).json({ error: 'Invalid diamond pack selected.' });
      return;
    }

    const baseUrl = resolveSafeBaseUrl(req);
    if (!baseUrl) {
      res.status(400).json({ error: 'Could not determine return URL for checkout.' });
      return;
    }

    try {
      const params = new URLSearchParams();
      params.set('mode', 'payment');
      params.set('success_url', `${baseUrl}/?diamond_checkout=success&session_id={CHECKOUT_SESSION_ID}`);
      params.set('cancel_url', `${baseUrl}/?diamond_checkout=cancel`);
      params.set('line_items[0][quantity]', '1');
      params.set('line_items[0][price_data][currency]', 'usd');
      params.set('line_items[0][price_data][unit_amount]', String(pack.priceUsdCents));
      params.set('line_items[0][price_data][product_data][name]', `${pack.name} (${pack.diamonds} Diamonds)`);
      params.set('line_items[0][price_data][product_data][description]', pack.tagline);
      params.set('metadata[packId]', pack.id);
      params.set('metadata[diamonds]', String(pack.diamonds));

      const stripeRes = await withTimeout(
        fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        }),
        10000,
        'Stripe checkout session'
      );

      const stripeData = (await stripeRes.json().catch(() => ({}))) as {
        id?: string;
        url?: string;
        error?: { message?: string };
      };

      if (!stripeRes.ok || !stripeData.url || !stripeData.id) {
        res.status(502).json({
          error: stripeData.error?.message || 'Unable to start Stripe Checkout session.',
        });
        return;
      }

      let safeCheckout = false;
      try {
        const parsed = new URL(stripeData.url);
        safeCheckout = parsed.protocol === 'https:' && parsed.hostname === 'checkout.stripe.com';
      } catch {
        safeCheckout = false;
      }
      if (!safeCheckout) {
        res.status(502).json({ error: 'Received an unexpected checkout URL.' });
        return;
      }

      res.json({ url: stripeData.url, sessionId: stripeData.id });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Payment gateway error.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/payments/verify-session', async (req, res) => {
    const stripeKey = resolveStripeSecretKey();
    if (!stripeKey) {
      res.status(503).json({ error: 'Payment gateway is not configured on the server.' });
      return;
    }

    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    if (!STRIPE_SESSION_ID_RE.test(sessionId)) {
      res.status(400).json({ error: 'Invalid payment session ID.' });
      return;
    }

    if (redeemedStripeSessions.has(sessionId)) {
      res.status(409).json({ error: 'This payment session has already been credited.' });
      return;
    }

    try {
      const stripeRes = await withTimeout(
        fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${stripeKey}`,
          },
        }),
        10000,
        'Stripe verify session'
      );

      const session = (await stripeRes.json().catch(() => ({}))) as {
        id?: string;
        mode?: string;
        payment_status?: string;
        amount_total?: number;
        currency?: string;
        metadata?: { packId?: string };
        error?: { message?: string };
      };

      if (!stripeRes.ok || !session.id) {
        res.status(502).json({ error: session.error?.message || 'Unable to verify payment.' });
        return;
      }

      if (session.mode !== 'payment' || session.payment_status !== 'paid') {
        res.status(402).json({ error: 'Payment has not been completed yet.' });
        return;
      }

      const pack = session.metadata?.packId ? DIAMOND_PACK_MAP.get(session.metadata.packId) : undefined;
      if (
        !pack ||
        session.currency?.toLowerCase() !== 'usd' ||
        session.amount_total !== pack.priceUsdCents
      ) {
        res.status(400).json({ error: 'Payment amount does not match a valid diamond pack.' });
        return;
      }

      redeemedStripeSessions.add(sessionId);
      res.json({
        ok: true,
        diamonds: pack.diamonds,
        packId: pack.id,
        packName: pack.name,
        sessionId,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to verify payment right now.';
      res.status(502).json({ error: msg });
    }
  });


  app.get('/manifest.webmanifest', (_req, res) => {
    const builtManifest = path.resolve(process.cwd(), 'dist', 'manifest.webmanifest');
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    if (fs.existsSync(builtManifest)) {
      res.sendFile(builtManifest);
      return;
    }
    res.json({
      id: '/',
      name: 'Purnima & Umesh – Dream Life Simulator',
      short_name: 'DreamLife',
      description:
        'A colorful 3D cartoon life simulation game where Purnima and Umesh grow from a modest cottage to a millionaire dream mansion.',
      theme_color: '#0f172a',
      background_color: '#0f172a',
      display: 'fullscreen',
      display_override: ['fullscreen', 'standalone'],
      orientation: 'any',
      start_url: '/',
      scope: '/',
      categories: ['games', 'simulation'],
      prefer_related_applications: false,
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    });
  });

  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const pkg = (process.env.TWA_PACKAGE_NAME || 'com.dreamlife.purnimaumesh').trim();
    const fingerprints = (process.env.TWA_SHA256_FINGERPRINTS || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[0-9A-Fa-f:]{40,120}$/.test(s));

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json([
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: pkg,
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ]);
  });

  const supportEmail = (process.env.SUPPORT_EMAIL || 'umeshprovidhy@gmail.com')
    .replace(/[<>"'&]/g, '')
    .trim();

  const sendPrivacyPage = (_req: express.Request, res: express.Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Privacy Policy – Purnima &amp; Umesh Dream Life Simulator</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:24px; line-height:1.65; }
    main { max-width:740px; margin:0 auto; background:#1e293b; border:1px solid #334155; border-radius:20px; padding:28px; }
    h1 { color:#fbbf24; margin-top:0; font-size:1.6rem; }
    h2 { color:#34d399; font-size:1.1rem; margin-top:22px; }
    a { color:#38bdf8; }
    .meta { color:#94a3b8; font-size:0.9rem; }
  </style>
</head>
<body>
  <main>
    <h1>Privacy Policy</h1>
    <p class="meta">App: Purnima &amp; Umesh – Dream Life Simulator · Effective: December 2026</p>
    <p>This Privacy Policy explains how Purnima &amp; Umesh – Dream Life Simulator handles information when you play on the web, PWA, or Android.</p>
    <h2>1. Information We Process</h2>
    <ul>
      <li><strong>Local Game Progress:</strong> By default, your game progress and custom photo album memories are stored locally in your browser/device storage.</li>
      <li><strong>Google Sign-In &amp; Cloud Sync (Optional):</strong> If you sign in with Google, we store your Firebase User ID, display name, profile photo URL, house progress, leaderboard stats, and player-to-player gifts in Firebase Firestore so you can sync across devices.</li>
      <li><strong>Multiplayer &amp; Live Chat:</strong> When connected to an online room, your display name, character position/actions, emotes, and room chat messages are relayed in real time to other players in the same room. Room chat history is held temporarily in server memory.</li>
      <li><strong>Voice Conversation (Optional):</strong> Audio recorded only while you press the microphone button inside AI Talk is sent to our server for speech-to-text transcription and voice reply generation, and is not permanently stored.</li>
    </ul>
    <h2>2. Data Sharing &amp; Ads</h2>
    <p>We do not sell your personal information or display third-party behavioral ad trackers. Public leaderboard entries only show your chosen display name and game stats when you sign in.</p>
    <h2>3. Data Deletion</h2>
    <p>You can permanently delete your cloud profile and cloud save at any time inside the game via <strong>Online Hub → Account &amp; Inbox → Delete Cloud Data</strong>. Full instructions are also available at <a href="/delete-account">/delete-account</a>.</p>
    <h2>4. Contact</h2>
    <p>For privacy questions or deletion requests, contact: <a href="mailto:${supportEmail}">${supportEmail}</a></p>
    <p><a href="/">← Back to Game</a></p>
  </main>
</body>
</html>`);
  };

  app.get('/privacy', sendPrivacyPage);
  app.get('/privacy-policy', sendPrivacyPage);

  app.get('/delete-account', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Delete Account &amp; Cloud Data – Purnima &amp; Umesh</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background:#0f172a; color:#e2e8f0; margin:0; padding:24px; line-height:1.65; }
    main { max-width:700px; margin:0 auto; background:#1e293b; border:1px solid #334155; border-radius:20px; padding:28px; }
    h1 { color:#fb7185; margin-top:0; font-size:1.55rem; }
    a { color:#38bdf8; }
  </style>
</head>
<body>
  <main>
    <h1>Account &amp; Cloud Data Deletion</h1>
    <p>You can delete all cloud data linked to your Google Sign-In in <strong>Purnima &amp; Umesh – Dream Life Simulator</strong> immediately inside the app:</p>
    <ol>
      <li>Open the game and tap <strong>Online Hub</strong> (or the Online button on the top HUD).</li>
      <li>Select the <strong>Account &amp; Inbox</strong> tab.</li>
      <li>Tap <strong>Delete Cloud Data</strong> and confirm.</li>
    </ol>
    <p>This immediately removes your public player profile (<code>playerProfiles</code>) and cloud save (<code>saves/cloud</code>) from Firebase Firestore and signs out your session.</p>
    <p>Need manual assistance? Email <a href="mailto:${supportEmail}">${supportEmail}</a> from your registered Google email address.</p>
    <p><a href="/">← Back to Game</a></p>
  </main>
</body>
</html>`);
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
  setupMultiplayerWebSocket(httpServer);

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

interface ServerPlayerPresence {
  id: string;
  uid: string | null;
  name: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  room: string;
  action: string;
  drivingKind: string | null;
  outfit: string;
  shoes: string;
  sunglasses: string;
  houseLevel: number;
  updatedAt: number;
}

interface ServerChatMessage {
  id: string;
  senderId: string;
  senderUid: string | null;
  senderName: string;
  text: string;
  ts: number;
}

interface MultiplayerRoomState {
  players: Map<string, { ws: WebSocket; player: ServerPlayerPresence }>;
  chatHistory: ServerChatMessage[];
}

const multiplayerRooms = new Map<string, MultiplayerRoomState>();

function getOrCreateRoom(roomId: string): MultiplayerRoomState {
  let room = multiplayerRooms.get(roomId);
  if (!room) {
    room = { players: new Map(), chatHistory: [] };
    multiplayerRooms.set(roomId, room);
  }
  return room;
}

function sanitizeRoomId(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') : '';
  return (s || 'global-valley').slice(0, 24);
}

function clampCoord(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function getOnlineStatsSnapshot() {
  let totalOnline = 0;
  const rooms: Array<{ roomId: string; players: number }> = [];
  multiplayerRooms.forEach((rm, roomId) => {
    const count = rm.players.size;
    if (count > 0) {
      totalOnline += count;
      rooms.push({ roomId, players: count });
    }
  });
  return { totalOnline, rooms };
}

function broadcastRoom(
  room: MultiplayerRoomState,
  payload: unknown,
  excludePlayerId?: string
) {
  const data = JSON.stringify(payload);
  room.players.forEach((entry, pid) => {
    if (excludePlayerId && pid === excludePlayerId) return;
    if (entry.ws.readyState === WebSocket.OPEN) {
      entry.ws.send(data);
    }
  });
}

function setupMultiplayerWebSocket(httpServer: http.Server) {
  const wss = new WebSocketServer({ noServer: true });
  const allowedEmotes = new Set(['wave', 'namaste', 'heart', 'dance', 'horn']);

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const parsed = new URL(request.url || '/', 'http://localhost');
      if (parsed.pathname !== '/ws/multiplayer') {
        return;
      }
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    const clientId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    let currentRoomId: string | null = null;
    let isAlive = true;

    const removeFromCurrentRoom = () => {
      if (!currentRoomId) return;
      const room = multiplayerRooms.get(currentRoomId);
      if (room) {
        room.players.delete(clientId);
        broadcastRoom(room, {
          type: 'player:left',
          playerId: clientId,
          onlineCount: room.players.size,
        });
        if (room.players.size === 0 && room.chatHistory.length === 0) {
          multiplayerRooms.delete(currentRoomId);
        }
      }
      currentRoomId = null;
    };

    const heartbeat = setInterval(() => {
      if (!isAlive) {
        clearInterval(heartbeat);
        ws.terminate();
        return;
      }
      isAlive = false;
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    }, 25000);

    ws.on('pong', () => {
      isAlive = true;
    });

    ws.on('message', (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawData.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      if (msg.type === 'ping') {
        const roomCount = currentRoomId ? multiplayerRooms.get(currentRoomId)?.players.size ?? 0 : 0;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'pong', onlineCount: roomCount }));
        }
        return;
      }

      if (msg.type === 'join') {
        const nextRoomId = sanitizeRoomId(msg.roomId);
        if (currentRoomId && currentRoomId !== nextRoomId) {
          removeFromCurrentRoom();
        }
        const room = getOrCreateRoom(nextRoomId);
        const rawPlayer = (msg.player as Record<string, unknown>) ?? {};
        const nameRaw = typeof rawPlayer.name === 'string' ? rawPlayer.name.trim().slice(0, 32) : '';
        const uidRaw =
          typeof rawPlayer.uid === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(rawPlayer.uid)
            ? rawPlayer.uid
            : null;
        const player: ServerPlayerPresence = {
          id: clientId,
          uid: uidRaw,
          name: nameRaw || `Player ${clientId.slice(-4)}`,
          x: clampCoord(rawPlayer.x, -450, 450, 0),
          y: clampCoord(rawPlayer.y, -10, 260, 0),
          z: clampCoord(rawPlayer.z, -450, 450, 2),
          yaw: clampCoord(rawPlayer.yaw, -Math.PI * 4, Math.PI * 4, 0),
          room: typeof rawPlayer.room === 'string' ? rawPlayer.room.slice(0, 16) : 'living',
          action: typeof rawPlayer.action === 'string' ? rawPlayer.action.slice(0, 24) : 'idle',
          drivingKind:
            typeof rawPlayer.drivingKind === 'string' ? rawPlayer.drivingKind.slice(0, 20) : null,
          outfit: typeof rawPlayer.outfit === 'string' ? rawPlayer.outfit.slice(0, 24) : 'simple',
          shoes: typeof rawPlayer.shoes === 'string' ? rawPlayer.shoes.slice(0, 24) : 'barefoot',
          sunglasses:
            typeof rawPlayer.sunglasses === 'string' ? rawPlayer.sunglasses.slice(0, 24) : 'none',
          houseLevel: Math.max(1, Math.min(5, Math.round(Number(rawPlayer.houseLevel ?? 1)))),
          updatedAt: Date.now(),
        };

        const alreadyInRoom = room.players.has(clientId);
        room.players.set(clientId, { ws, player });
        currentRoomId = nextRoomId;

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'init',
              selfId: clientId,
              roomId: nextRoomId,
              players: Array.from(room.players.values()).map((e) => e.player),
              chatHistory: room.chatHistory,
              onlineCount: room.players.size,
            })
          );
        }

        if (!alreadyInRoom) {
          broadcastRoom(
            room,
            {
              type: 'player:joined',
              player,
              onlineCount: room.players.size,
            },
            clientId
          );
        }
        return;
      }

      if (!currentRoomId) return;
      const room = multiplayerRooms.get(currentRoomId);
      const entry = room?.players.get(clientId);
      if (!room || !entry) return;

      if (msg.type === 'state') {
        const p = entry.player;
        p.x = clampCoord(msg.x, -450, 450, p.x);
        p.y = clampCoord(msg.y, -10, 260, p.y);
        p.z = clampCoord(msg.z, -450, 450, p.z);
        p.yaw = clampCoord(msg.yaw, -Math.PI * 4, Math.PI * 4, p.yaw);
        if (typeof msg.room === 'string') p.room = msg.room.slice(0, 16);
        if (typeof msg.action === 'string') p.action = msg.action.slice(0, 24);
        p.drivingKind = typeof msg.drivingKind === 'string' ? msg.drivingKind.slice(0, 20) : null;
        if (typeof msg.outfit === 'string') p.outfit = msg.outfit.slice(0, 24);
        if (typeof msg.shoes === 'string') p.shoes = msg.shoes.slice(0, 24);
        if (typeof msg.sunglasses === 'string') p.sunglasses = msg.sunglasses.slice(0, 24);
        if (msg.houseLevel !== undefined) {
          p.houseLevel = Math.max(1, Math.min(5, Math.round(Number(msg.houseLevel))));
        }
        p.updatedAt = Date.now();

        broadcastRoom(
          room,
          {
            type: 'player:state',
            id: clientId,
            x: p.x,
            y: p.y,
            z: p.z,
            yaw: p.yaw,
            room: p.room,
            action: p.action,
            drivingKind: p.drivingKind,
            outfit: p.outfit,
            shoes: p.shoes,
            sunglasses: p.sunglasses,
            houseLevel: p.houseLevel,
          },
          clientId
        );
        return;
      }

      if (msg.type === 'chat') {
        const text = typeof msg.text === 'string' ? msg.text.replace(/\s+/g, ' ').trim().slice(0, 140) : '';
        if (!text) return;
        const chatMsg: ServerChatMessage = {
          id: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          senderId: clientId,
          senderUid: entry.player.uid,
          senderName: entry.player.name,
          text,
          ts: Date.now(),
        };
        room.chatHistory.push(chatMsg);
        if (room.chatHistory.length > 30) {
          room.chatHistory.shift();
        }
        broadcastRoom(room, { type: 'chat:message', msg: chatMsg });
        return;
      }

      if (msg.type === 'emote') {
        const emote = typeof msg.emote === 'string' && allowedEmotes.has(msg.emote) ? msg.emote : 'wave';
        broadcastRoom(room, {
          type: 'emote:burst',
          id: clientId,
          name: entry.player.name,
          emote,
          ts: Date.now(),
        });
      }
    });

    ws.on('close', () => {
      clearInterval(heartbeat);
      removeFromCurrentRoom();
    });

    ws.on('error', () => {
      clearInterval(heartbeat);
      removeFromCurrentRoom();
    });
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
