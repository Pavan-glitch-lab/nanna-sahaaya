// src/App.jsx
import { useState, useRef, useCallback, useEffect } from 'react';
import './App.css';

import { Navbar }       from './components/Navbar.jsx';
import { BillCard }     from './components/BillCard.jsx';
import { Toast }        from './components/Toast.jsx';
import { useVoice }     from './hooks/useVoice.js';
import { handleIntent } from './data/intentHandler.js';

/* ---- quick-suggestion chips ---- */
const SUGGESTIONS = [
  'ನನ್ನ ವಿದ್ಯುತ್ ಬಿಲ್ ಎಷ್ಟು?',
  'ಕೊನೆಯ ದಿನಾಂಕ ಯಾವಾಗ?',
  'ಬಿಲ್ ವಿವರಿಸಿ',
  'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ?',
  'ಸರ್ಕಾರಿ ಯೋಜನೆ ಏನು?',
  'ರೈತರಿಗೆ ಸಲಹೆ ನೀಡಿ',
];

/* ---- service cards data ---- */
const SERVICES = [
  {
    icon: '⚡',
    title: 'ವಿದ್ಯುತ್ ಬಿಲ್ ಸಹಾಯಕ',
    desc: 'ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಿಲ್ ಮೊತ್ತ, ಕೊನೆಯ ದಿನಾಂಕ ಮತ್ತು ವಿವರ ತಿಳಿಯಿರಿ.',
    featured: true,
    query: 'ನನ್ನ ವಿದ್ಯುತ್ ಬಿಲ್ ಎಷ್ಟು ಬಂದಿದೆ?',
  },
  {
    icon: '🏛️',
    title: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    desc: 'PM-KISAN, ಆಯುಷ್ಮಾನ್ ಭಾರತ್, ಕರ್ನಾಟಕ ಕೃಷಿ ಭಾಗ್ಯ ಮತ್ತು ಹೆಚ್ಚಿನ ಯೋಜನೆ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ.',
    featured: false,
    query: 'ಸರ್ಕಾರಿ ಯೋಜನೆ ಏನಿದೆ?',
  },
  {
    icon: '🏥',
    title: 'ಆರೋಗ್ಯ ಮಾಹಿತಿ',
    desc: 'ಹತ್ತಿರದ ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ, ತುರ್ತು ಸೇವೆ ಮತ್ತು ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಕೇಂದ್ರ ಮಾಹಿತಿ.',
    featured: false,
    query: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ ಎಲ್ಲಿ ಇದೆ?',
  },
  {
    icon: '🌾',
    title: 'ಕೃಷಿ ಸಹಾಯ',
    desc: 'ಬೆಳೆ ಸಲಹೆ, ಮಳೆ ಮಾಹಿತಿ, ರಸಗೊಬ್ಬರ ಮತ್ತು ನೀರಾವರಿ ಟಿಪ್ಸ್.',
    featured: false,
    query: 'ರೈತರಿಗೆ ಏನು ಸಲಹೆ?',
  },
  {
    icon: '📋',
    title: 'ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳು',
    desc: 'ರೇಷನ್ ಕಾರ್ಡ್, ಆಧಾರ್, ಜನನ ಪ್ರಮಾಣಪತ್ರ ಮತ್ತು ಇತರ ಸೇವೆ ಮಾಹಿತಿ.',
    featured: false,
    query: 'ಸಾರ್ವಜನಿಕ ಸೇವೆ ಬಗ್ಗೆ ತಿಳಿಸಿ',
  },
  {
    icon: '💬',
    title: 'ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು',
    desc: 'ದೈನಂದಿನ ಜೀವನದ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ.',
    featured: false,
    query: 'ನಮಸ್ಕಾರ! ನೀವು ಏನು ಮಾಡಬಲ್ಲಿರಿ?',
  },
];

/* ---- why section ---- */
const WHY_ITEMS = [
  { icon: '🗣️', title: 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ', desc: 'ಟೈಪ್ ಮಾಡಬೇಕಿಲ್ಲ. ಮಾತನಾಡಿ, ಉತ್ತರ ಪಡೆಯಿರಿ.' },
  { icon: '👴', title: 'ಎಲ್ಲರಿಗೂ ಸುಲಭ', desc: 'ಹಿರಿಯ ನಾಗರಿಕರು, ರೈತರು ಮತ್ತು ಡಿಜಿಟಲ್ ತೊಡಕಿನವರಿಗೆ ಸರಳ.' },
  { icon: '🔒', title: 'ಸುರಕ್ಷಿತ', desc: 'ಪಾಸ್‌ವರ್ಡ್, OTP ಅಥವಾ ಬ್ಯಾಂಕ್ ವಿವರ ಕೇಳುವುದಿಲ್ಲ.' },
  { icon: '📶', title: 'ಸ್ಥಳೀಯ ಭಾಷೆ', desc: 'ಕನ್ನಡ ಮಾತ್ರ ಅಲ್ಲ, ಕನ್ನಡ-ಇಂಗ್ಲಿಷ್ ಮಿಶ್ರ ಭಾಷೆಯೂ ಅರ್ಥವಾಗುತ್ತದೆ.' },
];

/* ---- step cards ---- */
const STEPS = [
  { n: 1, icon: '🎤', title: 'ಮೈಕ್ ಒತ್ತಿರಿ', desc: 'ದೊಡ್ಡ ಹಸಿರು ಮೈಕ್ ಬಟನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.' },
  { n: 2, icon: '🗣️', title: 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ', desc: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.' },
  { n: 3, icon: '📝', title: 'ಪಠ್ಯ ನೋಡಿ', desc: 'ನಿಮ್ಮ ಮಾತು ಪಠ್ಯವಾಗಿ ಕಾಣಿಸುತ್ತದೆ.' },
  { n: 4, icon: '✅', title: 'ಉತ್ತರ ಪಡೆಯಿರಿ', desc: 'ಕನ್ನಡದಲ್ಲಿ ಸ್ಪಷ್ಟ ಉತ್ತರ ಓದಿ ಮತ್ತು ಕೇಳಿ.' },
];

/* =====================================================
   APP
   ===================================================== */
let msgIdCounter = 0;
function makeId() { return `msg-${++msgIdCounter}`; }

export default function App() {
  /* ---- state ---- */
  const [messages, setMessages] = useState([
    {
      id: makeId(),
      role: 'assistant',
      text: 'ನಮಸ್ಕಾರ! ನಾನು ನನ್ನ ಸಹಾಯ. ನಿಮಗೆ ವಿದ್ಯುತ್ ಬಿಲ್, ಸರ್ಕಾರಿ ಯೋಜನೆ, ಆರೋಗ್ಯ ಅಥವಾ ಕೃಷಿ ಬಗ್ಗೆ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಮೈಕ್ ಒತ್ತಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ!',
      showCard: false,
    },
  ]);
  const [micState, setMicState]   = useState('idle'); // idle | listening | processing | error
  const [textInput, setTextInput] = useState('');
  const [isTyping, setIsTyping]   = useState(false);
  const [toasts, setToasts]       = useState([]);
  const chatEndRef = useRef(null);

  /* ---- voice hook (Sonex TTS edition) ---- */
  const {
    supported,
    listening,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
    ttsState,       // 'idle' | 'loading' | 'playing' | 'error'
    ttsError,       // null or last error string
    ttsApiPresent,
    kannadaVoiceAvailable,
    voicesLoaded,
  } = useVoice({
    onResult: (transcript) => {
      setMicState('processing');
      addUserMessage(transcript);
      processQuery(transcript);
    },
    onError: (msg) => {
      setMicState('error');
      addToast(msg, 'error');
      setTimeout(() => setMicState('idle'), 3000);
    },
  });

  /* ---- auto-scroll ---- */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  /* ---- helpers ---- */
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const addUserMessage = useCallback((text) => {
    setMessages((m) => [...m, { id: makeId(), role: 'user', text }]);
  }, []);

  const addAssistantMessage = useCallback((text, showCard = false) => {
    setMessages((m) => [...m, { id: makeId(), role: 'assistant', text, showCard }]);
  }, []);

  /* ---- speak wrapper – calls Sonex TTS backend ---- */
  const speakOrWarn = useCallback((text) => {
    // Sonex TTS is always available via backend; errors surface through ttsError state.
    speak(text);
  }, [speak]);

  /* ---- process a query through the intent handler ---- */
  const processQuery = useCallback((query) => {
    setIsTyping(true);
    setTimeout(() => {
      const result = handleIntent(query);
      setIsTyping(false);
      addAssistantMessage(result.text, result.showCard || false);
      speakOrWarn(result.text);
      setMicState('idle');
    }, 700);
  }, [addAssistantMessage, speakOrWarn]);

  /* ---- microphone button click ---- */
  const handleMicClick = useCallback(() => {
    if (micState === 'listening') {
      stopListening();
      setMicState('idle');
      return;
    }
    if (!supported) {
      addToast('ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗ್ರಹಣ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome ಬ್ರೌಸರ್ ಬಳಸಿ.', 'error');
      return;
    }
    setMicState('listening');
    startListening();
  }, [micState, supported, startListening, stopListening, addToast]);

  /* ---- text submit ---- */
  const handleTextSubmit = useCallback((e) => {
    e.preventDefault();
    const q = textInput.trim();
    if (!q) return;
    setTextInput('');
    addUserMessage(q);
    setMicState('processing');
    processQuery(q);
  }, [textInput, addUserMessage, processQuery]);

  /* ---- suggestion chip click ---- */
  const handleSuggestion = useCallback((text) => {
    addUserMessage(text);
    setMicState('processing');
    processQuery(text);
  }, [addUserMessage, processQuery]);

  /* ---- service card click ---- */
  const handleServiceClick = useCallback((query) => {
    document.getElementById('chat-section')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      addUserMessage(query);
      setMicState('processing');
      processQuery(query);
    }, 400);
  }, [addUserMessage, processQuery]);

  /* ---- clear ---- */
  const clearChat = useCallback(() => {
    setMessages([
      {
        id: makeId(),
        role: 'assistant',
        text: 'ಸಂಭಾಷಣೆ ಮರುಪ್ರಾರಂಭ! ನಿಮ್ಮ ಹೊಸ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
        showCard: false,
      },
    ]);
    addToast('ಸಂಭಾಷಣೆ ತೆರವಾಯಿತು', 'success');
  }, [addToast]);

  /* ---- mic button label ---- */
  const micLabel = {
    idle:       '🎤 ಮಾತನಾಡಿ',
    listening:  '⏹️ ನಿಲ್ಲಿಸಿ',
    processing: '⏳ ಪ್ರಕ್ರಿಯೆ...',
    error:      '❌ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
  }[micState];

  const micStatusText = {
    idle:       supported ? 'ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ' : 'ಧ್ವನಿ ಗ್ರಹಣ ಲಭ್ಯವಿಲ್ಲ – ಟೈಪ್ ಮಾಡಿ',
    listening:  'ನಿಮ್ಮ ಮಾತನ್ನು ಕೇಳುತ್ತಿದ್ದೇನೆ...',
    processing: 'ಉತ್ತರ ಹುಡುಕುತ್ತಿದ್ದೇನೆ...',
    error:      'ದೋಷ ಸಂಭವಿಸಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  }[micState];

  /* ---- TTS status pill (Sonex Labs) ---- */
  const voiceStatusPill = (() => {
    if (ttsState === 'loading') return { icon: '⏳', text: 'ಧ್ವನಿ ತಯಾರಾಗುತ್ತಿದೆ…',   cls: 'pill-loading' };
    if (ttsState === 'playing') return { icon: '🔊', text: 'ಆಡಿಯೋ ನುಡಿಸುತ್ತಿದೆ',       cls: 'pill-ok' };
    if (ttsState === 'error')   return { icon: '⚠️', text: 'ಧ್ವನಿ ದೋಷ',              cls: 'pill-warn' };
    return                             { icon: '✅', text: 'ಸೋನೆಕ್ಸ್ ಕನ್ನಡ TTS ಸಿದ್ಧ', cls: 'pill-ok' };
  })();

  /* ================================================================
     RENDER
     ================================================================ */
  return (
    <>
      <Navbar />

      {/* ======= HERO ======= */}
      <section id="hero" className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Build for Bharat Round 2 · ಭಾರತ ಕ್ಕಾಗಿ ನಿರ್ಮಾಣ
          </div>

          <h1 className="hero-h1">
            ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಕೇಳಿ,<br />
            <span>ಉತ್ತರ ಪಡೆಯಿರಿ</span>
          </h1>

          <p className="hero-sub">
            ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ — ವಿದ್ಯುತ್ ಬಿಲ್, ಸರ್ಕಾರಿ ಯೋಜನೆ, ಆರೋಗ್ಯ ಅಥವಾ ಕೃಷಿ ಬಗ್ಗೆ ತಕ್ಷಣ ಉತ್ತರ ಪಡೆಯಿರಿ.
          </p>

          {/* BIG MIC BUTTON */}
          <div className="mic-wrapper">
            <button
              className={`mic-btn ${micState !== 'idle' ? micState : ''}`}
              onClick={handleMicClick}
              disabled={micState === 'processing'}
              aria-label={micLabel}
              aria-pressed={micState === 'listening'}
            >
              {micState === 'processing'
                ? <div className="spinner" />
                : micState === 'listening'
                  ? '⏹'
                  : '🎤'}
            </button>

            {micState === 'listening' && (
              <div className="wave-bars" aria-hidden>
                <span /><span /><span /><span /><span />
              </div>
            )}

            <p className={`mic-status ${micState !== 'idle' ? micState : ''}`}>
              {micStatusText}
            </p>

            {/* ---- Voice availability pill ---- */}
            <div className={`voice-status-pill ${voiceStatusPill.cls}`} role="status" aria-live="polite">
              <span aria-hidden>{voiceStatusPill.icon}</span>
              {' '}{voiceStatusPill.text}
            </div>
          </div>

          <p className="hero-instruction">
            💡 ಟೈಪ್ ಮಾಡಲು ಕೆಳಗೆ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ · ಉದಾಹರಣೆ: "ನನ್ನ electricity bill ಎಷ್ಟು?"
          </p>
        </div>
      </section>

      {/* ======= BROWSER WARNING – no speech recognition ======= */}
      {!supported && (
        <div className="browser-warning" role="alert">
          <span className="browser-warning-icon">⚠️</span>
          <div>
            <strong>ಧ್ವನಿ ಗ್ರಹಣ ಲಭ್ಯವಿಲ್ಲ:</strong> ನಿಮ್ಮ ಬ್ರೌಸರ್ Kannada speech recognition
            ಬೆಂಬಲಿಸುವುದಿಲ್ಲ. Google Chrome ಬಳಸಿದರೆ ಧ್ವನಿ ಸುಲಭವಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ.
            ಈಗ ಕೆಳಗಿನ ಪಠ್ಯ ಬಾಕ್ಸ್ ಬಳಸಿ.
          </div>
        </div>
      )}

      {/* ======= SONEX TTS ERROR BANNER ======= */}
      {ttsState === 'error' && ttsError && (
        <div className="browser-warning kn-voice-warn" role="alert">
          <span className="browser-warning-icon">⚠️</span>
          <div>
            <strong>ಧ್ವನಿ ದೋಷ: </strong>{ttsError}
          </div>
        </div>
      )}

      {/* ======= CHAT ======= */}
      <section id="chat-section" className="chat-section" aria-label="ಸಂಭಾಷಣೆ">
        <div className="chat-card">
          {/* Chat header */}
          <div className="chat-header">
            <div className="chat-header-title">
              <div className="chat-header-dot" />
              ನನ್ನ ಸಹಾಯ ಸಂಭಾಷಣೆ
            </div>
            <button className="clear-btn" onClick={clearChat} aria-label="ಸಂಭಾಷಣೆ ತೆರವುಗೊಳಿಸಿ">
              🗑️ ತೆರವು
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages" role="log" aria-live="polite" aria-label="ಸಂದೇಶಗಳು">
            {messages.map((msg) => (
              <div key={msg.id} className={`msg ${msg.role}`}>
                <div className="msg-avatar" aria-hidden>
                  {msg.role === 'assistant' ? '🤝' : '👤'}
                </div>
                <div>
                  <div className="msg-bubble">
                    {msg.text.split('\n').map((line, i) => (
                      <span key={i}>{line}{i < msg.text.split('\n').length - 1 && <br />}</span>
                    ))}
                  </div>
                  {msg.showCard && <BillCard />}
                  {msg.role === 'assistant' && (
                    <div className="msg-actions">
                      {/* Replay button – always available via Sonex TTS */}
                      <button
                        className={`msg-replay-btn ${ttsState === 'loading' || ttsState === 'playing' ? 'tts-busy' : ''}`}
                        onClick={() => speak(msg.text)}
                        disabled={ttsState === 'loading'}
                        aria-label={ttsState === 'loading' ? 'ಧ್ವನಿ ತಯಾರಾಗುತ್ತಿದೆ' : 'ಮತ್ತೆ ಕೇಳಿ'}
                      >
                        {ttsState === 'loading' ? '⏳ ತಯಾರಾಗುತ್ತಿದೆ…' :
                         ttsState === 'playing' ? '🔊 ನುಡಿಸುತ್ತಿದೆ…' :
                         '🔊 ಮತ್ತೆ ಕೇಳಿ'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="msg assistant">
                <div className="msg-avatar" aria-hidden>🤝</div>
                <div className="msg-bubble">
                  <div className="typing-indicator" aria-label="ಉತ್ತರ ಬರುತ್ತಿದೆ">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick suggestions */}
          <div className="quick-suggestions" role="group" aria-label="ಸಲಹಾ ಪ್ರಶ್ನೆಗಳು">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                className="suggestion-chip"
                onClick={() => handleSuggestion(s)}
                disabled={micState === 'processing'}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Text input */}
          <form className="chat-input-row" onSubmit={handleTextSubmit} aria-label="ಪಠ್ಯ ಇನ್‌ಪುಟ್">
            <input
              className="chat-input"
              type="text"
              placeholder="ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ… (e.g. ನನ್ನ electricity bill ಎಷ್ಟು?)"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              disabled={micState === 'processing'}
              aria-label="ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ"
            />
            <button
              className="chat-send-btn"
              type="submit"
              disabled={!textInput.trim() || micState === 'processing'}
              aria-label="ಕಳುಹಿಸಿ"
            >
              {micState === 'processing' ? <div className="spinner" /> : '➤ ಕಳುಹಿಸಿ'}
            </button>
          </form>
        </div>
      </section>

      {/* ======= SERVICES ======= */}
      <section id="services" aria-labelledby="services-heading">
        <div className="section">
          <div className="section-label">ಸೇವೆಗಳು</div>
          <h2 className="section-h2" id="services-heading">ನಾವು ಏನು ಮಾಡಬಲ್ಲೆವು?</h2>
          <p className="section-sub">ಕನ್ನಡದಲ್ಲಿ ಕೆಳಗಿನ ಯಾವುದೇ ಸೇವೆ ಬಗ್ಗೆ ಕೇಳಿ. ಸರಳ ಉತ್ತರ ಪಡೆಯಿರಿ.</p>

          <div className="services-grid">
            {SERVICES.map((svc) => (
              <div
                key={svc.title}
                className={`service-card ${svc.featured ? 'featured' : ''}`}
                onClick={() => handleServiceClick(svc.query)}
                role="button"
                tabIndex={0}
                aria-label={`${svc.title} ಸೇವೆ ತೆರೆಯಿರಿ`}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleServiceClick(svc.query); }}
              >
                <div className="service-icon" aria-hidden>{svc.icon}</div>
                <div className="service-title">{svc.title}</div>
                <p className="service-desc">{svc.desc}</p>
                <button
                  className="service-explore-btn"
                  onClick={(e) => { e.stopPropagation(); handleServiceClick(svc.query); }}
                >
                  ಅನ್ವೇಷಿಸಿ →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= HOW IT WORKS ======= */}
      <section id="how" className="how-section" aria-labelledby="how-heading">
        <div className="how-inner">
          <div className="section-label">ಹೇಗೆ ಬಳಸುವುದು</div>
          <h2 className="section-h2" id="how-heading">4 ಸರಳ ಹಂತಗಳು</h2>
          <p className="section-sub">ಯಾವುದೇ ತಂತ್ರಜ್ಞಾನ ಜ್ಞಾನ ಅಗತ್ಯವಿಲ್ಲ. ಮಾತನಾಡಿ, ಉತ್ತರ ಪಡೆಯಿರಿ.</p>

          <div className="steps-grid">
            {STEPS.map((step) => (
              <div key={step.n} className="step-card">
                <div className="step-number">{step.n}</div>
                <div className="step-icon" aria-hidden>{step.icon}</div>
                <div className="step-title">{step.title}</div>
                <p className="step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= WHY SECTION ======= */}
      <section aria-labelledby="why-heading">
        <div className="section">
          <div className="section-label">ಏಕೆ ನನ್ನ ಸಹಾಯ?</div>
          <h2 className="section-h2" id="why-heading">ಎಲ್ಲರಿಗೂ ತಂತ್ರಜ್ಞಾನ</h2>
          <p className="section-sub">ಡಿಜಿಟಲ್ ಭಾರತದ ಲಾಭ ಎಲ್ಲ ಕನ್ನಡಿಗರಿಗೂ ಸಿಗಲಿ.</p>

          <div className="why-grid">
            {WHY_ITEMS.map((w) => (
              <div key={w.title} className="why-card">
                <div className="why-icon" aria-hidden>{w.icon}</div>
                <div>
                  <div className="why-title">{w.title}</div>
                  <p className="why-desc">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= FOOTER ======= */}
      <footer id="footer" className="footer" aria-label="ಪಾದಟಿಪ್ಪಣಿ">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-brand-name">🤝 Nanna Sahaaya</div>
            <div className="footer-brand-kn">ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ನಿಮ್ಮ ಸಹಾಯಕ</div>
            <p className="footer-brand-desc">
              Build for Bharat Round 2 · ಭಾರತ ಕ್ಕಾಗಿ ನಿರ್ಮಾಣ ಸ್ಪರ್ಧೆಗೆ ಸಲ್ಲಿಸಿದ ಪ್ರಾಜೆಕ್ಟ್.
              ಕರ್ನಾಟಕದ ಜನರಿಗೆ ಡಿಜಿಟಲ್ ಮಾಹಿತಿ ಸರಳವಾಗಿ ಕನ್ನಡದಲ್ಲಿ ನೀಡುವ ಗುರಿ.
            </p>
          </div>
          <div>
            <div className="footer-col-title">ಸೇವೆಗಳು</div>
            <ul className="footer-col-links">
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleServiceClick('ನನ್ನ ವಿದ್ಯುತ್ ಬಿಲ್ ಎಷ್ಟು?'); }}>ವಿದ್ಯುತ್ ಬಿಲ್</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleServiceClick('ಸರ್ಕಾರಿ ಯೋಜನೆ ಏನಿದೆ?'); }}>ಸರ್ಕಾರಿ ಯೋಜನೆ</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleServiceClick('ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ ಎಲ್ಲಿ?'); }}>ಆರೋಗ್ಯ</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleServiceClick('ರೈತರಿಗೆ ಏನು ಸಲಹೆ?'); }}>ಕೃಷಿ</a></li>
            </ul>
          </div>
          <div>
            <div className="footer-col-title">ಮಾಹಿತಿ</div>
            <ul className="footer-col-links">
              <li><a href="https://buildforindia.devfolio.co/" target="_blank" rel="noopener noreferrer">Build for Bharat</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>GitHub</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()}>README</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div>© 2026 Nanna Sahaaya · Build for Bharat Round 2 · ಮಾದರಿ ಪ್ರಾಜೆಕ್ಟ್</div>
          <div className="footer-disclaimer">
            ⚠️ ವಿದ್ಯುತ್ ಬಿಲ್ ಮಾಹಿತಿ ಮಾದರಿ ಮಾತ್ರ. ಯಾವುದೇ ನೈಜ ಖಾತೆ ಸಂಪರ್ಕ ಇಲ್ಲ. ಅಧಿಕೃತ ಮಾಹಿತಿಗೆ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ಭೇಟಿ ಮಾಡಿ.
          </div>
        </div>
      </footer>

      {/* ======= TOASTS ======= */}
      <Toast toasts={toasts} />
    </>
  );
}
