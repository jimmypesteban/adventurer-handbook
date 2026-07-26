import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import SparkleBurst from '../components/SparkleBurst';
import { speak } from '../lib/speech';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Track, Unit, VocabItem } from '../lib/types';

type Stage = { kind: 'card'; item: VocabItem } | { kind: 'quiz'; item: VocabItem; options: string[] };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildStages(unit: Unit): Stage[] {
  const cardStages: Stage[] = unit.items.map((item) => ({ kind: 'card', item }));
  const otherEnglish = unit.items.map((i) => i.english);
  const quizStages: Stage[] = unit.items.map((item) => {
    const distractors = shuffle(otherEnglish.filter((e) => e !== item.english)).slice(0, 3);
    return { kind: 'quiz', item, options: shuffle([item.english, ...distractors]) };
  });
  return [...cardStages, ...quizStages];
}

export default function LessonScreen({
  unit,
  track,
  onBack,
  onComplete,
}: {
  unit: Unit;
  track: Track;
  onBack: () => void;
  onComplete: (correct: number, total: number) => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const stages = useMemo(() => buildStages(unit), [unit]);
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [sparkleTrigger, setSparkleTrigger] = useState(0);

  const stage = stages[index];
  const quizTotal = unit.items.length;
  const progressPct = Math.round(((index + 1) / stages.length) * 100);

  function next() {
    if (index + 1 >= stages.length) {
      onComplete(correct, quizTotal);
      return;
    }
    setSelected(null);
    setIndex(index + 1);
  }

  function answer(option: string, item: VocabItem) {
    if (selected) return;
    setSelected(option);
    const isCorrect = option === item.english;
    if (isCorrect) {
      setCorrect((c) => c + 1);
      setSparkleTrigger((t) => t + 1);
    }
    setTimeout(next, 500);
  }

  const reading = stage.item ? (track === 'mandarin' ? stage.item.pinyin : stage.item.jyutping) : '';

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
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>
      </View>

      {stage.kind === 'card' && (
        <View style={styles.cardArea}>
          <AnimatedPressable style={styles.hanziCard} onPress={() => speak(stage.item.hanzi, track)}>
            <Text style={styles.hanzi}>{stage.item.hanzi}</Text>
            <Text style={styles.reading}>{reading}</Text>
            <Text style={styles.tapHint}>tap to hear it</Text>
          </AnimatedPressable>
          <Text style={styles.english}>{stage.item.english}</Text>
          {stage.item.exampleHanzi && (
            <AnimatedPressable style={styles.exampleCard} onPress={() => speak(stage.item.exampleHanzi!, track)}>
              <Text style={styles.exampleHanzi}>{stage.item.exampleHanzi}</Text>
              <Text style={styles.exampleReading}>
                {track === 'mandarin' ? stage.item.examplePinyin : stage.item.exampleJyutping}
              </Text>
              <Text style={styles.exampleEnglish}>{stage.item.exampleEnglish}</Text>
            </AnimatedPressable>
          )}
          <AnimatedPressable style={styles.primaryButton} onPress={next}>
            <Text style={styles.primaryLabel}>NEXT</Text>
          </AnimatedPressable>
        </View>
      )}

      {stage.kind === 'quiz' && (
        <View style={styles.cardArea}>
          <Text style={styles.quizPrompt}>What does this mean?</Text>
          <AnimatedPressable style={styles.hanziCard} onPress={() => speak(stage.item.hanzi, track)}>
            <Text style={styles.hanzi}>{stage.item.hanzi}</Text>
            <Text style={styles.reading}>{reading}</Text>
          </AnimatedPressable>
          <View style={styles.options}>
            {stage.options.map((option) => {
              const isSelected = selected === option;
              const isCorrectOption = option === stage.item.english;
              const showState = selected !== null;
              return (
                <AnimatedPressable
                  key={option}
                  style={[
                    styles.optionButton,
                    showState && isCorrectOption && styles.optionCorrect,
                    showState && isSelected && !isCorrectOption && styles.optionWrong,
                  ]}
                  onPress={() => answer(option, stage.item)}
                >
                  <Text style={styles.optionLabel}>{option}</Text>
                </AnimatedPressable>
              );
            })}
          </View>
          <SparkleBurst trigger={sparkleTrigger} theme={theme} />
        </View>
      )}
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    topRow: { flexDirection: 'row', alignItems: 'center', gap: space.rowGap, marginBottom: space.sectionGap },
    backLabel: { color: theme.fgDim, fontSize: 16 },
    progressTrack: { flex: 1, height: 3, backgroundColor: theme.border, borderRadius: 2 },
    progressFill: { height: 3, backgroundColor: theme.fg, borderRadius: 2 },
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
    english: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 16 },
    exampleCard: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      paddingVertical: space.space12,
      paddingHorizontal: space.space16,
      alignItems: 'center',
      maxWidth: 280,
    },
    exampleHanzi: { color: theme.fgDim, fontFamily: theme.displayFont, fontSize: 17, textAlign: 'center' },
    exampleReading: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space6, textAlign: 'center' },
    exampleEnglish: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space6, fontStyle: 'italic', textAlign: 'center' },
    primaryButton: { backgroundColor: theme.fg, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space32 },
    primaryLabel: { color: theme.bg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    quizPrompt: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13 },
    options: { width: '100%', gap: space.space12 },
    optionButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    optionCorrect: { borderColor: theme.success },
    optionWrong: { borderColor: theme.danger },
    optionLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 14 },
  });
}
