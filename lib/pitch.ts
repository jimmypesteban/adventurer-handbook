export type ToneResult = {
  tone: 1 | 2 | 3 | 4;
  /** Pitch contour in semitones relative to this recording's median pitch, for visualization. */
  contour: number[];
};

export class ToneAnalysisError extends Error {}

export function isTonePracticeSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.AudioContext !== 'undefined';
}

// Autocorrelation pitch detector (the standard "ACF2+" approach): find the lag with the
// strongest self-similarity in a windowed frame, refine it with parabolic interpolation,
// convert lag -> frequency. Works well for a single sustained voiced syllable.
function autoCorrelatePitch(frame: Float32Array, sampleRate: number): number {
  const size = frame.length;
  let rms = 0;
  for (let i = 0; i < size; i++) rms += frame[i] * frame[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return -1;

  let start = 0;
  let end = size - 1;
  const threshold = 0.2;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(frame[i]) < threshold) { start = i; break; }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(frame[size - i]) < threshold) { end = size - i; break; }
  }
  const trimmed = frame.slice(start, end);
  const n = trimmed.length;
  if (n < 8) return -1;

  const correlation = new Float64Array(n);
  for (let lag = 0; lag < n; lag++) {
    let sum = 0;
    for (let i = 0; i < n - lag; i++) sum += trimmed[i] * trimmed[i + lag];
    correlation[lag] = sum;
  }

  let d = 0;
  while (d + 1 < n && correlation[d] > correlation[d + 1]) d++;

  let maxVal = -1;
  let maxLag = -1;
  for (let lag = d; lag < n; lag++) {
    if (correlation[lag] > maxVal) { maxVal = correlation[lag]; maxLag = lag; }
  }
  if (maxLag <= 0) return -1;

  const x1 = correlation[maxLag - 1] ?? correlation[maxLag];
  const x2 = correlation[maxLag];
  const x3 = correlation[maxLag + 1] ?? correlation[maxLag];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  const refinedLag = a ? maxLag - b / (2 * a) : maxLag;

  return sampleRate / refinedLag;
}

function extractPitchTrack(channelData: Float32Array, sampleRate: number): number[] {
  const frameSize = 2048;
  const hop = 512;
  const freqs: number[] = [];
  for (let start = 0; start + frameSize <= channelData.length; start += hop) {
    const freq = autoCorrelatePitch(channelData.subarray(start, start + frameSize), sampleRate);
    if (freq > 60 && freq < 500) freqs.push(freq);
  }
  return freqs;
}

function average(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// Heuristic thresholds below are rough, ear-tuned guesses for an MVP — not measured against a
// real speaker corpus. Expect to retune once this gets used against actual recordings.
function classifyContour(freqs: number[]): ToneResult | null {
  if (freqs.length < 4) return null;

  const sorted = [...freqs].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const semitones = freqs.map((f) => 12 * Math.log2(f / median));

  const third = Math.max(1, Math.floor(semitones.length / 3));
  const seg1 = average(semitones.slice(0, third));
  const seg2 = average(semitones.slice(third, 2 * third));
  const seg3 = average(semitones.slice(2 * third));
  const range = Math.max(...semitones) - Math.min(...semitones);

  let tone: 1 | 2 | 3 | 4;
  if (range < 2.5) {
    tone = 1;
  } else if (seg2 < seg1 - 1 && seg2 < seg3 - 1) {
    tone = 3;
  } else if (seg3 - seg1 > 1.5) {
    tone = 2;
  } else if (seg1 - seg3 > 1.5) {
    tone = 4;
  } else {
    tone = seg3 > seg1 ? 2 : 4;
  }

  return { tone, contour: semitones };
}

export async function recordAndAnalyzeTone(durationMs = 1500): Promise<ToneResult | null> {
  if (!isTonePracticeSupported()) {
    throw new ToneAnalysisError('Tone practice needs the web build (microphone + Web Audio API).');
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : undefined;
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

    const stopped = new Promise<Blob>((resolve) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
    });

    recorder.start();
    await new Promise((resolve) => setTimeout(resolve, durationMs));
    recorder.stop();
    const blob = await stopped;

    const arrayBuffer = await blob.arrayBuffer();
    const audioContext = new AudioContext();
    try {
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      const channelData = audioBuffer.getChannelData(0);
      const freqs = extractPitchTrack(channelData, audioBuffer.sampleRate);
      return classifyContour(freqs);
    } finally {
      audioContext.close();
    }
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}
