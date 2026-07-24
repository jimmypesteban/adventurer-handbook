import * as Speech from 'expo-speech';
import { Track } from './types';

const LOCALE_BY_TRACK: Record<Track, string> = {
  mandarin: 'zh-CN',
  cantonese: 'zh-HK',
};

export function speak(text: string, track: Track) {
  // Chrome has a long-standing bug where cancel() immediately followed by speak() in the same
  // tick silently drops the new utterance — a short delay avoids the race.
  Speech.stop();
  setTimeout(() => {
    Speech.speak(text, { language: LOCALE_BY_TRACK[track], pitch: 1, rate: 0.9 });
  }, 50);
}
