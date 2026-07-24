import { Track } from './types';

const LOCALE_BY_TRACK: Record<Track, string> = {
  mandarin: 'zh-CN',
  cantonese: 'zh-HK',
};

export class SpeechRecognitionError extends Error {}

function getRecognitionCtor(): any {
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
}

export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && !!getRecognitionCtor();
}

/** Wraps the (Chrome-only, webkit-prefixed) Web Speech API for a single one-shot utterance. */
export function recognizeSpeech(track: Track, timeoutMs = 5000): Promise<string> {
  return new Promise((resolve, reject) => {
    const RecognitionCtor = getRecognitionCtor();
    if (!RecognitionCtor) {
      reject(new SpeechRecognitionError('Speech recognition needs a browser with Web Speech API support (Chrome).'));
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = LOCALE_BY_TRACK[track];
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      recognition.stop();
      reject(new SpeechRecognitionError("Didn't catch that — try again."));
    }, timeoutMs);

    recognition.onresult = (event: any) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      resolve(transcript);
    };

    recognition.onerror = (event: any) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(
        new SpeechRecognitionError(
          event.error === 'not-allowed' ? 'Microphone permission denied.' : `Recognition error: ${event.error}`
        )
      );
    };

    recognition.onend = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(new SpeechRecognitionError("Didn't catch that — try again."));
    };

    recognition.start();
  });
}
