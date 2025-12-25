import { GoogleGenAI, Modality } from "@google/genai";

// Simple in-memory cache to prevent re-fetching common phrases
const audioCache: Record<string, AudioBuffer> = {};
let audioContext: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;
let currentRequestId = 0;

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

// Base64 decoding helper
function decodeBase64(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export const stopAudio = () => {
  // Increment request ID so any pending fetches know they are stale
  currentRequestId++;

  // Stop Web Audio
  if (currentSource) {
    try {
      currentSource.stop();
      currentSource.disconnect();
    } catch (e) {
      // Ignore errors if already stopped
    }
    currentSource = null;
  }

  // Stop Web Speech API
  window.speechSynthesis.cancel();
};

// Helper to play via Browser Native API (Fallback)
const playWebSpeech = (text: string, resolve: () => void) => {
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to find a Hindi voice first, else English
  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(v => v.lang.includes('hi'));
  
  if (hindiVoice) {
    utterance.voice = hindiVoice;
    utterance.lang = 'hi-IN';
  } else {
    utterance.lang = 'en-IN'; // Indian English fallback
  }

  utterance.rate = 0.9; // Slightly slow for kids
  utterance.pitch = 1.1; // Friendly pitch
  
  utterance.onend = () => resolve();
  utterance.onerror = () => resolve(); // Resolve even on error to keep flow going
  window.speechSynthesis.speak(utterance);
};

export const playSound = async (text: string, isTutor: boolean = true): Promise<void> => {
  // Stop any currently playing audio immediately
  stopAudio();
  
  // Capture the current request ID to handle async cancellation
  const thisRequestId = currentRequestId;

  return new Promise<void>(async (resolve) => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    
    // Check if cancelled during resume
    if (thisRequestId !== currentRequestId) {
        resolve();
        return;
    }

    // 1. Check Cache
    if (audioCache[text]) {
      playBuffer(audioCache[text], resolve);
      return;
    }

    // 2. Optimization: If text is short (1-2 words), prefer Web Speech API to save Quota
    // Only use Gemini for long sentences or when explicitly acting as Tutor
    if (!text.includes(' ') && !isTutor) {
      playWebSpeech(text, resolve);
      return;
    }

    try {
      if (!process.env.API_KEY) {
        throw new Error("No API Key");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      });

      // Check if cancelled during fetch
      if (thisRequestId !== currentRequestId) {
        resolve();
        return;
      }

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (base64Audio) {
        const audioData = decodeBase64(base64Audio);
        const audioBuffer = await ctx.decodeAudioData(audioData.buffer);
        audioCache[text] = audioBuffer; // Cache it for future use
        
        // Check if cancelled during decode
        if (thisRequestId !== currentRequestId) {
            resolve();
            return;
        }
        
        playBuffer(audioBuffer, resolve);
      } else {
        throw new Error("No audio data received");
      }

    } catch (error: any) {
      if (thisRequestId !== currentRequestId) {
          resolve();
          return;
      }

      // 3. Graceful Fallback
      // If error contains '429' or 'quota', it means we hit the limit.
      // We switch to Web Speech API instantly.
      const isQuotaError = error.message?.includes('429') || error.message?.includes('quota') || error.toString().includes('quota');
      
      if (isQuotaError) {
        console.warn("Gemini Quota Exceeded: Switching to Browser Voice for this turn.");
      } else {
        console.warn("Gemini TTS Error, falling back:", error);
      }

      playWebSpeech(text, resolve);
    }
  });
};

const playBuffer = (buffer: AudioBuffer, onEnded: () => void) => {
  const ctx = getAudioContext();
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.onended = () => {
    if (currentSource === source) {
      currentSource = null;
    }
    onEnded();
  };
  currentSource = source;
  source.start(0);
};

export const initAudio = () => {
  getAudioContext();
};