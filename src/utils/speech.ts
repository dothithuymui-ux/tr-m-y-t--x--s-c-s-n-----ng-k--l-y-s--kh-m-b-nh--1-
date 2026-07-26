/**
 * Text-to-Speech utility for Vietnamese AI voice guidance.
 * Tailored for elderly and illiterate citizens at Trạm Y Tế Xã Sóc Sơn.
 */

let synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
let currentAudio: HTMLAudioElement | null = null;

// Preload browser voices if Web Speech is available
if (synth && typeof window !== 'undefined') {
  synth.getVoices();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => {
      if (synth) synth.getVoices();
    };
  }
}

/**
 * Stop any ongoing speech (both AI audio playback & Web Speech synthesis)
 */
export function stopSpeech(): void {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore pause errors
    }
    currentAudio = null;
  }
  if (synth) {
    try {
      synth.cancel();
    } catch {
      // ignore cancel errors
    }
  }
}

/**
 * Speak Vietnamese text using Google AI Vietnamese Voice engine with WebSpeech fallback
 */
export function speakVietnamese(
  text: string,
  onEnd?: () => void,
  rate: number = 0.95, // Slightly slower & clearer for elderly listeners
  pitch: number = 1.0
): void {
  if (typeof window === 'undefined' || !text.trim()) return;

  // Cancel any active speech first
  stopSpeech();

  const cleanText = text.trim();

  // Method 1: AI Vietnamese Voice via /api/tts MP3 Stream
  const ttsUrl = `/api/tts?text=${encodeURIComponent(cleanText)}`;
  const audio = new Audio(ttsUrl);
  currentAudio = audio;

  let isHandled = false;

  const cleanup = () => {
    if (currentAudio === audio) {
      currentAudio = null;
    }
  };

  audio.onended = () => {
    if (!isHandled) {
      isHandled = true;
      cleanup();
      if (onEnd) onEnd();
    }
  };

  audio.onerror = () => {
    if (!isHandled) {
      isHandled = true;
      cleanup();
      // Fallback to browser Web Speech API
      speakWebSpeech(cleanText, onEnd, rate, pitch);
    }
  };

  audio.play().catch(() => {
    // If browser restricts autoplay without user gesture or network fails, fallback to Web Speech API
    if (!isHandled) {
      isHandled = true;
      cleanup();
      speakWebSpeech(cleanText, onEnd, rate, pitch);
    }
  });
}

/**
 * Fallback Web Speech Synthesis for Vietnamese
 */
function speakWebSpeech(
  text: string,
  onEnd?: () => void,
  rate: number = 0.95,
  pitch: number = 1.0
): void {
  if (!synth) {
    if (onEnd) onEnd();
    return;
  }

  try {
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'vi-VN';
    utterance.rate = rate;
    utterance.pitch = pitch;

    const voices = synth.getVoices();
    const viVoice =
      voices.find((v) => v.lang === 'vi-VN' && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('HoaiMy'))) ||
      voices.find((v) => v.lang.startsWith('vi') || v.lang.includes('VN')) ||
      voices.find((v) => v.name.toLowerCase().includes('vietnamese'));

    if (viVoice) {
      utterance.voice = viVoice;
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    synth.speak(utterance);
  } catch (err) {
    console.warn('Web Speech synthesis error:', err);
    if (onEnd) onEnd();
  }
}

export function isSpeaking(): boolean {
  const isAudioPlaying = currentAudio !== null && !currentAudio.paused;
  const isSynthSpeaking = synth ? synth.speaking : false;
  return isAudioPlaying || isSynthSpeaking;
}

