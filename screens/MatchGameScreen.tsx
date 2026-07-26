import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import SparkleBurst from '../components/SparkleBurst';
import { speak } from '../lib/speech';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Track, Unit, VocabItem } from '../lib/types';

type Round = { item: VocabItem; options: string[] };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRounds(unit: Unit): Round[] {
  const pool = unit.items.map((i) => i.english);
  return shuffle(unit.items).map((item) => {
    const distractors = shuffle(pool.filter((e) => e !== item.english)).slice(0, 3);
    return { item, options: shuffle([item.english, ...distractors]) };
  });
}

export default function MatchGameScreen({
  unit,
  track,
  bestScore,
  onBack,
  onFinish,
}: {
  unit: Unit;
  track: Track;
  bestScore: number | null;
  onBack: () => void;
  onFinish: (score: number, total: number) => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const rounds = useMemo(() => buildRounds(unit), [unit]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [sparkleTrigger, setSparkleTrigger] = useState(0);

  const round = rounds[index];
  const reading = track === 'mandarin' ? round.item.pinyin : round.item.jyutping;

  function answer(option: string) {
    if (selected) return;
    setSelected(option);
    const isCorrect = option === round.item.english;
    const nextScore = isCorrect ? score + 1 : score;
    if (isCorrect) {
      setScore(nextScore);
      setSparkleTrigger((t) => t + 1);
    }
    setTimeout(() => {
      if (index + 1 >= rounds.length) {
        onFinish(nextScore, rounds.length);
        return;
      }
      setSelected(null);
      setIndex(index + 1);
    }, 450);
  }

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
        <Text style={styles.scoreLabel}>
          {index + 1}/{rounds.length} · score {score}
          {bestScore != null ? ` · best ${bestScore}` : ''}
        </Text>
      </View>

      <View style={styles.cardArea}>
        <AnimatedPressable style={styles.hanziCard} onPress={() => speak(round.item.hanzi, track)}>
          <Text style={styles.hanzi}>{round.item.hanzi}</Text>
          <Text style={styles.reading}>{reading}</Text>
        </AnimatedPressable>
        <View style={styles.options}>
          {round.options.map((option) => {
            const isSelected = selected === option;
            const isCorrectOption = option === round.item.english;
            const showState = selected !== null;
            return (
              <AnimatedPressable
                key={option}
                style={[
                  styles.optionButton,
                  showState && isCorrectOption && styles.optionCorrect,
                  showState && isSelected && !isCorrectOption && styles.optionWrong,
                ]}
                onPress={() => answer(option)}
              >
                <Text style={styles.optionLabel}>{option}</Text>
              </AnimatedPressable>
            );
          })}
        </View>
        <SparkleBurst trigger={sparkleTrigger} theme={theme} />
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sectionGap },
    backLabel: { color: theme.fgDim, fontSize: 16 },
    scoreLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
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
    options: { width: '100%', gap: space.space12 },
    optionButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    optionCorrect: { borderColor: theme.success },
    optionWrong: { borderColor: theme.danger },
    optionLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 14 },
  });
}
