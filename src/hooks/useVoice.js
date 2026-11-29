// src/hooks/useVoice.js
// Nanna Sahaaya – Voice Hook (Sonex Labs TTS Edition)
//
// SPEECH RECOGNITION: Web Speech API, kn-IN  (unchanged)
// TEXT-TO-SPEECH:     Sonex Labs via /api/tts proxy (replaces browser speechSynthesis)
//
// The /api/tts endpoint is handled by the Express backend in server/index.js.
// SONEX_API_KEY is NEVER used or even referenced in this frontend file.

import { useState, useRef, useEffect, useCallback } from 'react';

const SR_LANG = 'kn-IN';

// ---------------------------------------------------------------------------
// TTS state values exported to App.jsx
//   'idle'       – nothing playing
//   'loading'    – fetch in progress (generating audio)
//   'playing'    – audio element is playing
//   'error'      – last request failed
// ---------------------------------------------------------------------------

export function useVoice({ onResult, onError }) {
  /* ---- speech recognition ---- */
  const [srSupported, setSrSupported] = useState(false);
  const [listening, setListening]     = useState(false);

  /* ---- sonex TTS state ---- */
  const [ttsState, setTtsState]       = useState('idle'); // 'idle'|'loading'|'playing'|'error'
  const [ttsError, setTtsError]       = useState(null);   // last error message string

  const recognitionRef = useRef(null);
  const audioRef       = useRef(null);  // current HTMLAudioElement
  const blobUrlRef     = useRef(null);  // object URL to revoke after playback

  // -------------------------------------------------------------------------
  // 1. SET UP SPEECH RECOGNITION (kn-IN – untouched from original)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSrSupported(!!SR);
    if (!SR) return;

    const recog = new SR();
    recog.lang              = SR_LANG;
    recog.continuous        = false;
    recog.interimResults    = false;
    recog.maxAlternatives   = 3;

    recog.onresult = (e) => {
      const transcript = e.results[0][0].transcript.trim();
      setListening(false);
      onResult?.(transcript);
    };

    recog.onerror = (e) => {
      setListening(false);
      let msg = 'ಮಾತನ್ನು ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.';
      if (e.error === 'not-allowed' || e.error === 'permission-denied')
        msg = 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ.';
      else if (e.error === 'no-speech')
        msg = 'ಯಾವುದೇ ಮಾತನ್ನು ಗ್ರಹಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಮಾತನಾಡಿ.';
      else if (e.error === 'network')
        msg = 'ನೆಟ್‌ವರ್ಕ್ ದೋಷ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರೀಕ್ಷಿಸಿ.';
      else if (e.error === 'language-not-supported')
        msg = 'ಕನ್ನಡ ಭಾಷೆ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.';
      onError?.(msg);
    };

    recog.onend = () => setListening(false);

    recognitionRef.current = recog;
    return () => { try { recog.abort(); } catch (_) {} };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // -------------------------------------------------------------------------
  // 2. CLEANUP – revoke object URLs when component unmounts
  // -------------------------------------------------------------------------
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // -------------------------------------------------------------------------
  // 3. RECOGNITION CONTROLS
  // -------------------------------------------------------------------------
  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch (err) {
      console.warn('[SR] start error', err);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    try { recognitionRef.current.stop(); } catch (_) {}
    setListening(false);
  }, []);

  // -------------------------------------------------------------------------
  // 4. AUDIO HELPERS
  // -------------------------------------------------------------------------
  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
  }

  // -------------------------------------------------------------------------
  // 5. SPEAK – calls /api/tts, plays returned MP3
  //
  // Returns nothing; updates ttsState so App.jsx can show status.
  // onPlayEnd(success: boolean) is called when playback finishes or on error.
  // -------------------------------------------------------------------------
  const speak = useCallback(async (text, onPlayEnd) => {
    if (!text || !text.trim()) return;

    // Stop any currently playing audio first
    stopAudio();
    setTtsError(null);
    setTtsState('loading');

    let audioBlob;
    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '') : '';
      const endpoint = apiBase ? `${apiBase}/api/tts` : '/api/tts';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (!response.ok) {
        // Parse error message from backend JSON
        let errMsg = `TTS ದೋಷ (${response.status})`;
        try {
          const errData = await response.json();
          if (errData.error) errMsg = errData.error;
        } catch (_) { /* ignore JSON parse failure */ }

        setTtsError(errMsg);
        setTtsState('error');
        onPlayEnd?.(false);
        return;
      }

      audioBlob = await response.blob();
    } catch (networkErr) {
      console.error('[TTS] fetch error:', networkErr);
      const msg = 'ಸರ್ವರ್ ಸಂಪರ್ಕ ದೋಷ. Backend ಚಾಲನೆಯಲ್ಲಿದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.';
      setTtsError(msg);
      setTtsState('error');
      onPlayEnd?.(false);
      return;
    }

    // Create a blob URL and play the audio
    const url = URL.createObjectURL(audioBlob);
    blobUrlRef.current = url;

    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onplay = () => setTtsState('playing');

    audio.onended = () => {
      setTtsState('idle');
      stopAudio();
      onPlayEnd?.(true);
    };

    audio.onerror = (e) => {
      console.error('[TTS] Audio playback error', e);
      const msg = 'ಆಡಿಯೋ ಪ್ಲೇಬ್ಯಾಕ್ ದೋಷ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.';
      setTtsError(msg);
      setTtsState('error');
      stopAudio();
      onPlayEnd?.(false);
    };

    try {
      await audio.play();
    } catch (playErr) {
      // Autoplay may be blocked by the browser until user gesture
      console.warn('[TTS] play() blocked or failed:', playErr.message);
      const msg = 'ಆಡಿಯೋ ಸ್ವಯಂಚಾಲಿತ ಪ್ಲೇ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು 🔊 ಬಟನ್ ಒತ್ತಿ ಕೇಳಿ.';
      setTtsError(msg);
      setTtsState('error');
      // Keep the blob URL alive so the user can manually trigger playback
      onPlayEnd?.(false);
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    stopAudio();
    setTtsState('idle');
    setTtsError(null);
  }, []);

  // -------------------------------------------------------------------------
  // 6. EXPORTED API
  // -------------------------------------------------------------------------
  return {
    // Speech recognition
    supported:        srSupported,
    listening,
    startListening,
    stopListening,

    // Sonex TTS
    ttsState,       // 'idle' | 'loading' | 'playing' | 'error'
    ttsError,       // null or last error string
    speak,
    cancelSpeech,

    // Compatibility shims so App.jsx doesn't need a rewrite for the voice pill
    // We always report TTS as "available" – the backend/API key may fail at runtime
    ttsApiPresent:        true,
    kannadaVoiceAvailable: true,
    voicesLoaded:          true,
  };
}
