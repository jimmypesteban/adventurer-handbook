const TONE_MARKS: Record<string, 1 | 2 | 3 | 4> = {
  ā: 1, á: 2, ǎ: 3, à: 4,
  ē: 1, é: 2, ě: 3, è: 4,
  ī: 1, í: 2, ǐ: 3, ì: 4,
  ō: 1, ó: 2, ǒ: 3, ò: 4,
  ū: 1, ú: 2, ǔ: 3, ù: 4,
  ǖ: 1, ǘ: 2, ǚ: 3, ǜ: 4,
};

/** Reads the tone number off a pinyin syllable's diacritic. Returns null for neutral tone / no mark found. */
export function toneOfSyllable(pinyin: string): 1 | 2 | 3 | 4 | null {
  for (const ch of pinyin) {
    const tone = TONE_MARKS[ch];
    if (tone) return tone;
  }
  return null;
}

export function isSingleSyllable(pinyin: string): boolean {
  return pinyin.trim().length > 0 && !pinyin.trim().includes(' ');
}
