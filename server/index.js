// server/index.js
// Nanna Sahaaya – Backend API Server
// Provides a secure proxy to Sonex Labs TTS API.
// The SONEX_API_KEY is NEVER sent to the browser.

'use strict';

require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const fetch    = require('node-fetch');

const app  = express();
const PORT = process.env.PORT || 3001;

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(express.json({ limit: '64kb' }));

// Allow requests from the Vite dev server and any same-origin production setup.
// In production, replace the origin list with your deployed domain.
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173', // vite preview
];

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (e.g. curl, Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error(`CORS: origin "${origin}" is not allowed`));
      }
    },
    methods: ['POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

// ---------------------------------------------------------------------------
// Validate environment
// ---------------------------------------------------------------------------
const SONEX_API_KEY = process.env.SONEX_API_KEY;
const SONEX_VOICE_ID = process.env.SONEX_VOICE_ID || null; // optional Mitaali voice

if (!SONEX_API_KEY) {
  console.error(
    '[Nanna Sahaaya Server] ERROR: SONEX_API_KEY is not set in server/.env.\n' +
    'Please create server/.env and add: SONEX_API_KEY=your_key_here'
  );
  // Do NOT exit – let the server start so we can return a clear error to the browser.
}

// ---------------------------------------------------------------------------
// POST /api/tts
// Body: { "text": "<Kannada text up to 5000 chars>" }
// Returns: audio/mpeg (MP3) bytes
// ---------------------------------------------------------------------------
app.post('/api/tts', async (req, res) => {
  // ---- Validate the API key is configured ----
  if (!SONEX_API_KEY) {
    return res.status(503).json({
      error: 'TTS service is not configured. Please set SONEX_API_KEY in server/.env.',
    });
  }

  // ---- Validate request body ----
  const { text } = req.body || {};

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Request body must contain a non-empty "text" string.' });
  }

  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return res.status(400).json({ error: '"text" must not be blank.' });
  }
  if (trimmed.length > 5000) {
    return res.status(400).json({ error: '"text" must not exceed 5,000 characters.' });
  }

  // ---- Build Sonex Labs request payload ----
  const payload = {
    text: trimmed,
    output_format: 'mp3',
  };

  // Only include voice_id when the env variable is set
  if (SONEX_VOICE_ID) {
    payload.voice_id = SONEX_VOICE_ID;
  }

  // ---- Call Sonex Labs API ----
  let sonexResponse;
  try {
    sonexResponse = await fetch('https://api.sonexlabs.com/v1/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SONEX_API_KEY}`,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg, audio/*, */*',
      },
      body: JSON.stringify(payload),
      // 30-second timeout
      timeout: 30000,
    });
  } catch (networkErr) {
    console.error('[TTS] Network error calling Sonex Labs:', networkErr.message);
    return res.status(502).json({
      error: 'ಸಂಪರ್ಕ ದೋಷ: Sonex Labs API ತಲುಪಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      detail: 'Network error: could not reach Sonex Labs API.',
    });
  }

  // ---- Handle Sonex API errors ----
  if (!sonexResponse.ok) {
    let detail = `Sonex API returned HTTP ${sonexResponse.status}`;
    try {
      const errBody = await sonexResponse.text();
      // Log details server-side only – never expose the key
      console.error(`[TTS] Sonex error ${sonexResponse.status}:`, errBody.substring(0, 300));
      // Parse JSON error if available
      try {
        const errJson = JSON.parse(errBody);
        if (errJson.message || errJson.error) {
          detail = errJson.message || errJson.error;
        }
      } catch (_) { /* not JSON */ }
    } catch (_) { /* could not read body */ }

    // Map known HTTP codes to Kannada messages
    const kannadaMsg = {
      401: 'API ಕೀ ಅಮಾನ್ಯ. ದಯವಿಟ್ಟು SONEX_API_KEY ಪರಿಶೀಲಿಸಿ.',
      402: 'ಖಾತೆ ಬ್ಯಾಲೆನ್ಸ್ ಸಾಲದು. Sonex Labs ಖಾತೆ ಮರುಪೂರ್ಣಗೊಳಿಸಿ.',
      429: 'ತುಂಬಾ ವೇಗದ ವಿನಂತಿ. ಸ್ವಲ್ಪ ನಿರೀಕ್ಷಿಸಿ.',
      500: 'Sonex Labs ಸರ್ವರ್ ದೋಷ. ನಂತರ ಪ್ರಯತ್ನಿಸಿ.',
      503: 'Sonex Labs ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.',
    }[sonexResponse.status] || `TTS ದೋಷ (${sonexResponse.status}). ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.`;

    return res.status(sonexResponse.status >= 500 ? 502 : sonexResponse.status).json({
      error: kannadaMsg,
      detail,
    });
  }

  // ---- Stream audio back to the frontend ----
  const contentType = sonexResponse.headers.get('content-type') || 'audio/mpeg';

  // Buffer the audio so we can send it correctly
  let audioBuffer;
  try {
    audioBuffer = await sonexResponse.buffer();
  } catch (bufErr) {
    console.error('[TTS] Failed to read audio buffer from Sonex:', bufErr.message);
    return res.status(502).json({
      error: 'ಆಡಿಯೋ ಓದಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    });
  }

  res.set({
    'Content-Type': contentType,
    'Content-Length': audioBuffer.length,
    // Prevent browser from caching TTS audio (dynamic content)
    'Cache-Control': 'no-store',
  });
  return res.send(audioBuffer);
});

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Nanna Sahaaya TTS Proxy',
    sonexKeySet: !!SONEX_API_KEY,
    voiceId: SONEX_VOICE_ID || '(not set – using Sonex default)',
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`\n🤝 Nanna Sahaaya Backend running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   TTS:    POST http://localhost:${PORT}/api/tts`);
  if (!SONEX_API_KEY) {
    console.warn('\n⚠️  SONEX_API_KEY is NOT set – TTS calls will return 503.');
    console.warn('   Add it to: Nanna-Sahaaya/server/.env\n');
  } else {
    console.log('   ✅ SONEX_API_KEY loaded from .env\n');
  }
});
