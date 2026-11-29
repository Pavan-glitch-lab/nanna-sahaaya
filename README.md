# ನನ್ನ ಸಹಾಯ — Nanna Sahaaya

> **ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ನಿಮ್ಮ ಸಹಾಯಕ.**
> A Kannada voice-first AI assistant for everyday access — electricity bills, government schemes, health, and agriculture.

Built for the **Build for Bharat Round 2** challenge.

---

## Architecture

```
Nanna-Sahaaya/
├── index.html              # App entry point
├── src/                    # React + Vite frontend
│   ├── App.jsx             # Main app component
│   ├── hooks/useVoice.js   # Web Speech API (recognition) + Sonex TTS (synthesis)
│   ├── components/         # Navbar, BillCard, Toast
│   └── data/               # Intent handler, demo data
├── server/                 # Express backend (TTS proxy)
│   ├── index.js            # POST /api/tts endpoint
│   ├── .env                # ⚠️ SECRET – never commit (create manually)
│   └── .env.example        # Safe template with placeholder values
├── vite.config.js          # Proxies /api/* to http://localhost:3001
└── .gitignore              # Excludes server/.env
```

**TTS Flow:**
```
Browser → POST /api/tts (text) → Vite proxy → Express server → Sonex Labs API
                                                                      ↓
Browser ← Audio MP3 bytes ←────────────────────────────────── Sonex Labs API
```
The `SONEX_API_KEY` never leaves the server. It is never sent to the browser.

---

## Prerequisites

- Node.js 18+
- Google Chrome (for Kannada speech recognition via Web Speech API)
- A [Sonex Labs](https://sonexlabs.com) account with a valid API key

---

## Setup

### 1. Clone / open the project

```powershell
cd C:\Users\Home\OneDrive\Documents\Nanna-Sahaaya
```

### 2. Install frontend dependencies

```powershell
npm install
```

### 3. Install backend dependencies

```powershell
cd server
npm install
cd ..
```

### 4. Configure the API key (REQUIRED)

Create the file `server/.env` (**manually — do not commit it**):

```
C:\Users\Home\OneDrive\Documents\Nanna-Sahaaya\server\.env
```

Paste the following content and replace the placeholder with your real key:

```env
SONEX_API_KEY=your_actual_sonex_labs_api_key_here

# Optional: Mitaali voice ID (leave commented if unsure)
# SONEX_VOICE_ID=mitaali_voice_id_here
```

A template is available at `server/.env.example` for reference.

---

## Running Locally

You need **two terminal windows** running simultaneously.

### Terminal 1 — Start the backend

```powershell
cd C:\Users\Home\OneDrive\Documents\Nanna-Sahaaya\server
node index.js
```

You should see:
```
🤝 Nanna Sahaaya Backend running at http://localhost:3001
   ✅ SONEX_API_KEY loaded from .env
```

Health check: http://localhost:3001/api/health

### Terminal 2 — Start the frontend

```powershell
cd C:\Users\Home\OneDrive\Documents\Nanna-Sahaaya
npm run dev
```

Then open **http://localhost:5173** in Google Chrome.

---

## Testing Kannada Voice Output

1. Open http://localhost:5173 in **Google Chrome**.
2. Click the green 🎤 microphone button (or type a question in the box).
3. Ask a question in Kannada, e.g.: `ನನ್ನ ವಿದ್ಯುತ್ ಬಿಲ್ ಎಷ್ಟು?`
4. The assistant will reply in Kannada text. TTS will automatically generate audio via Sonex Labs.
5. The status pill shows: `⏳ ಧ್ವನಿ ತಯಾರಾಗುತ್ತಿದೆ…` → `🔊 ಆಡಿಯೋ ನುಡಿಸುತ್ತಿದೆ` → `✅ ಸೋನೆಕ್ಸ್ ಕನ್ನಡ TTS ಸಿದ್ಧ`.
6. Click **🔊 ಮತ್ತೆ ಕೇಳಿ** on any message to replay it.

---

## Security Notes

| What | Where |
|------|-------|
| `SONEX_API_KEY` stored | `server/.env` only |
| `SONEX_API_KEY` exposed to browser | ❌ Never |
| `SONEX_API_KEY` in `VITE_` variables | ❌ Never |
| `server/.env` in git | ❌ Excluded by `.gitignore` |
| API key in logs | ❌ Never printed |

---

## Environment Variables

### `server/.env` (backend only — never commit)

| Variable | Required | Description |
|----------|----------|-------------|
| `SONEX_API_KEY` | ✅ Yes | Your Sonex Labs API key |
| `SONEX_VOICE_ID` | Optional | Mitaali or other voice ID; omit to use Sonex default |
| `PORT` | Optional | Backend port (default: `3001`) |

---

## API Endpoint

### `POST /api/tts`

**Request:**
```json
{ "text": "ನಮಸ್ಕಾರ! ನಾನು ನನ್ನ ಸಹಾಯ." }
```

**Success:** Returns `audio/mpeg` bytes (MP3).

**Errors:**

| HTTP | Meaning |
|------|---------|
| 400 | Text is empty or > 5000 characters |
| 401 | Invalid Sonex API key |
| 402 | Insufficient Sonex account balance |
| 429 | Rate limit hit |
| 502 | Network error or Sonex server error |
| 503 | `SONEX_API_KEY` not configured in `server/.env` |

---

## Build for Production

```powershell
npm run build
```

Output is in `dist/`. Deploy `dist/` as a static site and the `server/` folder as a Node.js service.
