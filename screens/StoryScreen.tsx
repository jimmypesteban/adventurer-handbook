import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import StoryIllustration from '../components/StoryIllustration';
import { isSpeechRecognitionSupported, recognizeSpeech } from '../lib/speechRecognition';
import { speak } from '../lib/speech';
import { MatchResult, scoreTranscript } from '../lib/textMatch';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Story, Track } from '../lib/types';

type Status = 'idle' | 'listening' | 'result' | 'error';

const SUCCESS_THRESHOLD = 0.7;

export default function StoryScreen({
  story,
  track,
  onBack,
  onComplete,
}: {
  story: Story;
  track: Track;
  onBack: () => void;
  onComplete?: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>('idle');
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const sentence = story.sentences[index];
  const finished = index >= story.sentences.length;
  const reading = track === 'mandarin' ? sentence?.pinyin : sentence?.jyutping;
  const supported = isSpeechRecognitionSupported();

  function resetSentenceState() {
    setStatus('idle');
    setMatchResult(null);
    setErrorMessage('');
  }

  function goNext() {
    const nextIndex = index + 1;
    if (nextIndex >= story.sentences.length) onComplete?.();
    setIndex(nextIndex);
    resetSentenceState();
  }

  function restart() {
    setIndex(0);
    resetSentenceState();
  }

  async function readAloud() {
    if (!sentence) return;
    setStatus('listening');
    try {
      const transcript = await recognizeSpeech(track);
      setMatchResult(scoreTranscript(sentence.hanzi, transcript));
      setStatus('result');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Recognition failed.');
      setStatus('error');
    }
  }

  const success = matchResult && matchResult.score >= SUCCESS_THRESHOLD;

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <AnimatedPressable onPress={onBack}>
          <Text style={styles.backLabel}>✕</Text>
        </AnimatedPressable>
        {!finished && (
          <Text style={styles.progress}>{index + 1}/{story.sentences.length}</Text>
        )}
      </View>

      {finished ? (
        <View style={styles.cardArea}>
          <Text style={styles.theEnd}>The End</Text>
          <AnimatedPressable style={styles.primaryButton} onPress={restart}>
            <Text style={styles.primaryLabel}>READ AGAIN</Text>
          </AnimatedPressable>
        </View>
      ) : (
        <View style={styles.cardArea}>
          <View style={styles.illustrationFrame}>
            <StoryIllustration id={sentence.illustration} color={theme.fg} size={96} />
          </View>
          <AnimatedPressable style={styles.sentenceCard} onPress={() => speak(sentence.hanzi, track)}>
            <Text style={styles.hanzi}>
              {[...sentence.hanzi].map((ch, i) => {
                const matched = status === 'result' && matchResult?.matchedChars.has(ch);
                return (
                  <Text key={i} style={matched ? styles.hanziMatched : undefined}>
                    {ch}
                  </Text>
                );
              })}
            </Text>
            <Text style={styles.reading}>{reading}</Text>
            <Text style={styles.tapHint}>tap to hear it read aloud</Text>
          </AnimatedPressable>
          <Text style={styles.english}>{sentence.english}</Text>

          {status === 'idle' && supported && (
            <AnimatedPressable style={styles.primaryButton} onPress={readAloud}>
              <Text style={styles.primaryLabel}>READ IT BACK</Text>
            </AnimatedPressable>
          )}

          {!supported && (
            <Text style={styles.message}>
              Reading it back needs Chrome's speech recognition — you can still listen and follow along.
            </Text>
          )}

          {status === 'listening' && (
            <View style={styles.primaryButton}>
              <Text style={styles.primaryLabel}>LISTENING…</Text>
            </View>
          )}

          {status === 'error' && (
            <>
              <Text style={styles.errorText}>{errorMessage}</Text>
              <AnimatedPressable style={styles.secondaryButton} onPress={readAloud}>
                <Text style={styles.secondaryLabel}>TRY AGAIN</Text>
              </AnimatedPressable>
            </>
          )}

          {status === 'result' && (
            <>
              <Text style={[styles.resultLabel, { color: success ? theme.success : theme.fgDim }]}>
                {success ? 'Great reading!' : 'Good try — the highlighted words landed.'}
              </Text>
              <View style={styles.resultActions}>
                <AnimatedPressable style={styles.secondaryButton} onPress={readAloud}>
                  <Text style={styles.secondaryLabel}>TRY AGAIN</Text>
                </AnimatedPressable>
                <AnimatedPressable style={styles.primaryButton} onPress={goNext}>
                  <Text style={styles.primaryLabel}>NEXT</Text>
                </AnimatedPressable>
              </View>
            </>
          )}

          {status === 'idle' && (
            <AnimatedPressable onPress={goNext}>
              <Text style={styles.skipLabel}>skip →</Text>
            </AnimatedPressable>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sectionGap },
    backLabel: { color: theme.fgDim, fontSize: 16 },
    progress: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
    cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.space20 },
    illustrationFrame: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.space12,
      backgroundColor: theme.bgAlt,
    },
    sentenceCard: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      paddingVertical: space.space28,
      paddingHorizontal: space.space24,
      alignItems: 'center',
      maxWidth: 320,
    },
    hanzi: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 32, textAlign: 'center', lineHeight: 46 },
    hanziMatched: { color: theme.success },
    reading: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13, marginTop: space.space12, textAlign: 'center' },
    tapHint: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, marginTop: space.space12, letterSpacing: 1 },
    english: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 15, textAlign: 'center' },
    primaryButton: { backgroundColor: theme.fg, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space32 },
    primaryLabel: { color: theme.bg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    secondaryButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space24 },
    secondaryLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    resultActions: { flexDirection: 'row', gap: space.space12 },
    resultLabel: { fontFamily: theme.monoFont, fontSize: 14, textAlign: 'center' },
    message: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center', maxWidth: 280 },
    errorText: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center' },
    skipLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
    theEnd: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 32 },
  });
}
