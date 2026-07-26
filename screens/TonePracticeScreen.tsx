import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polyline } from 'react-native-svg';
import AnimatedPressable from '../components/AnimatedPressable';
import SparkleBurst from '../components/SparkleBurst';
import { isTonePracticeSupported, recordAndAnalyzeTone, ToneResult } from '../lib/pitch';
import { isSingleSyllable, toneOfSyllable } from '../lib/pinyin';
import { speak } from '../lib/speech';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Unit, VocabItem } from '../lib/types';

type Status = 'idle' | 'recording' | 'analyzing' | 'result' | 'error';

const TONE_DESCRIPTIONS: Record<1 | 2 | 3 | 4, string> = {
  1: 'flat / high',
  2: 'rising',
  3: 'dipping',
  4: 'falling',
};

function pickRandom<T>(items: T[], exclude?: T): T {
  const pool = items.length > 1 && exclude ? items.filter((i) => i !== exclude) : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

function Contour({ semitones, color }: { semitones: number[]; color: string }) {
  const width = 240;
  const height = 80;
  const clamped = semitones.map((s) => Math.max(-6, Math.min(6, s)));
  const points = clamped
    .map((s, i) => {
      const x = clamped.length > 1 ? (i / (clamped.length - 1)) * width : width / 2;
      const y = height / 2 - (s / 6) * (height / 2 - 10);
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <Svg width={width} height={height}>
      <Polyline points={points} fill="none" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

export default function TonePracticeScreen({
  unit,
  onBack,
  onCorrectTone,
}: {
  unit: Unit;
  onBack: () => void;
  onCorrectTone?: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const eligible = useMemo(
    () => unit.items.filter((item) => isSingleSyllable(item.pinyin) && toneOfSyllable(item.pinyin) !== null),
    [unit]
  );

  const [item, setItem] = useState<VocabItem | undefined>(eligible[0]);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<ToneResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [sparkleTrigger, setSparkleTrigger] = useState(0);

  const supported = isTonePracticeSupported();
  const expectedTone = item ? toneOfSyllable(item.pinyin) : null;

  async function record() {
    if (!item) return;
    setStatus('recording');
    try {
      const analyzed = await recordAndAnalyzeTone(1500);
      setStatus('analyzing');
      if (!analyzed) {
        setErrorMessage("Couldn't hear a clear tone — try again a little louder.");
        setStatus('error');
        return;
      }
      setResult(analyzed);
      setStatus('result');
      if (expectedTone && analyzed.tone === expectedTone) {
        onCorrectTone?.();
        setSparkleTrigger((t) => t + 1);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Recording failed.');
      setStatus('error');
    }
  }

  function nextWord() {
    setItem((prev) => pickRandom(eligible, prev));
    setResult(null);
    setStatus('idle');
  }

  if (eligible.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}>
        <BackButton onBack={onBack} theme={theme} />
        <Text style={styles.message}>No single-syllable words in this unit yet — tone practice needs one syllable per word.</Text>
      </View>
    );
  }

  if (!supported) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}>
        <BackButton onBack={onBack} theme={theme} />
        <Text style={styles.message}>Tone practice needs a microphone and the web build for now — open this app with `expo start --web`.</Text>
      </View>
    );
  }

  const isCorrect = result && expectedTone && result.tone === expectedTone;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <BackButton onBack={onBack} theme={theme} />

      {item && (
        <View style={styles.cardArea}>
          <AnimatedPressable style={styles.hanziCard} onPress={() => speak(item.hanzi, 'mandarin')}>
            <Text style={styles.hanzi}>{item.hanzi}</Text>
            <Text style={styles.reading}>{item.pinyin}</Text>
            <Text style={styles.tapHint}>tap to hear it</Text>
          </AnimatedPressable>

          {status === 'idle' && (
            <AnimatedPressable style={styles.primaryButton} onPress={record}>
              <Text style={styles.primaryLabel}>RECORD</Text>
            </AnimatedPressable>
          )}

          {status === 'recording' && (
            <View style={styles.primaryButton}>
              <Text style={styles.primaryLabel}>LISTENING…</Text>
            </View>
          )}

          {status === 'analyzing' && <Text style={styles.message}>Analyzing…</Text>}

          {status === 'error' && (
            <>
              <Text style={styles.errorText}>{errorMessage}</Text>
              <AnimatedPressable style={styles.secondaryButton} onPress={record}>
                <Text style={styles.secondaryLabel}>TRY AGAIN</Text>
              </AnimatedPressable>
            </>
          )}

          {status === 'result' && result && expectedTone && (
            <>
              <Contour semitones={result.contour} color={isCorrect ? theme.success : theme.danger} />
              <Text style={[styles.resultLabel, { color: isCorrect ? theme.success : theme.danger }]}>
                {isCorrect ? 'Correct tone!' : `Sounded like tone ${result.tone} (${TONE_DESCRIPTIONS[result.tone]})`}
              </Text>
              <Text style={styles.resultMeta}>
                Target: tone {expectedTone} · {TONE_DESCRIPTIONS[expectedTone]}
              </Text>
              <View style={styles.resultActions}>
                <AnimatedPressable style={styles.secondaryButton} onPress={record}>
                  <Text style={styles.secondaryLabel}>TRY AGAIN</Text>
                </AnimatedPressable>
                <AnimatedPressable style={styles.primaryButton} onPress={nextWord}>
                  <Text style={styles.primaryLabel}>NEXT WORD</Text>
                </AnimatedPressable>
              </View>
            </>
          )}
          <SparkleBurst trigger={sparkleTrigger} theme={theme} />
        </View>
      )}
    </ScrollView>
  );
}

function BackButton({ onBack, theme }: { onBack: () => void; theme: Theme }) {
  return (
    <AnimatedPressable onPress={onBack} style={{ marginBottom: space.space16, alignSelf: 'flex-start' }}>
      <Text style={{ color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 }}>← BACK</Text>
    </AnimatedPressable>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.space20 },
    hanziCard: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      paddingVertical: space.space32,
      paddingHorizontal: space.space32,
      alignItems: 'center',
      minWidth: 220,
    },
    hanzi: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 48 },
    reading: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 14, marginTop: space.space12 },
    tapHint: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, marginTop: space.space12, letterSpacing: 1 },
    primaryButton: { backgroundColor: theme.fg, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space32 },
    primaryLabel: { color: theme.bg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    secondaryButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space24 },
    secondaryLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    resultActions: { flexDirection: 'row', gap: space.space12 },
    resultLabel: { fontFamily: theme.monoFont, fontSize: 14, textAlign: 'center' },
    resultMeta: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12 },
    message: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13, lineHeight: 20 },
    errorText: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center' },
  });
}
