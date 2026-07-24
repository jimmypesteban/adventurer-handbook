const PUNCTUATION = /[，。！？、,.!?~\s]/g;

export function normalizeHanzi(text: string): string {
  return text.replace(PUNCTUATION, '');
}

export type MatchResult = {
  score: number; // 0..1, share of expected characters found in the transcript
  matchedChars: Set<string>;
};

/**
 * Character-set overlap, not sequence alignment — good enough to say "you got most of these
 * words" without needing a full edit-distance/alignment pass for an MVP.
 */
export function scoreTranscript(expectedHanzi: string, transcript: string): MatchResult {
  const expectedChars = [...normalizeHanzi(expectedHanzi)];
  const transcriptChars = new Set([...normalizeHanzi(transcript)]);

  if (expectedChars.length === 0) return { score: 0, matchedChars: new Set() };

  const matchedChars = new Set<string>();
  let hits = 0;
  for (const ch of expectedChars) {
    if (transcriptChars.has(ch)) {
      hits++;
      matchedChars.add(ch);
    }
  }

  return { score: hits / expectedChars.length, matchedChars };
}
