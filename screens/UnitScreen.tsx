import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import { isSingleSyllable, toneOfSyllable } from '../lib/pinyin';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Track, Unit, UnitProgress } from '../lib/types';

export default function UnitScreen({
  unit,
  progress,
  track,
  onBack,
  onStartLesson,
  onStartGame,
  onStartTonePractice,
}: {
  unit: Unit;
  progress: UnitProgress | undefined;
  track: Track;
  onBack: () => void;
  onStartLesson: () => void;
  onStartGame: () => void;
  onStartTonePractice: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const hasToneWords = unit.items.some((item) => isSingleSyllable(item.pinyin) && toneOfSyllable(item.pinyin) !== null);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + space.screenTopInset, paddingHorizontal: space.screenPadding, paddingBottom: space.screenPadding }}
    >
      <AnimatedPressable onPress={onBack} style={styles.back}>
        <Text style={styles.backLabel}>← UNITS</Text>
      </AnimatedPressable>

      <Text style={styles.title}>{unit.title}</Text>
      <Text style={styles.description}>{unit.description}</Text>

      <View style={styles.actions}>
        <AnimatedPressable style={styles.primaryButton} onPress={onStartLesson}>
          <Text style={styles.primaryLabel}>{progress?.lessonComplete ? 'Review lesson' : 'Start lesson'}</Text>
        </AnimatedPressable>
        <AnimatedPressable style={styles.secondaryButton} onPress={onStartGame}>
          <Text style={styles.secondaryLabel}>Play match game</Text>
          {progress?.bestMatchScore != null && (
            <Text style={styles.secondaryMeta}>best: {progress.bestMatchScore}/{unit.items.length}</Text>
          )}
        </AnimatedPressable>
        {track === 'mandarin' && hasToneWords && (
          <AnimatedPressable style={styles.secondaryButton} onPress={onStartTonePractice}>
            <Text style={styles.secondaryLabel}>Practice tones (mic)</Text>
          </AnimatedPressable>
        )}
      </View>

      <Text style={styles.sectionLabel}>Words in this unit</Text>
      <View style={styles.list}>
        {unit.items.map((item) => {
          const exampleReading = track === 'mandarin' ? item.examplePinyin : item.exampleJyutping;
          return (
            <View key={item.id} style={styles.row}>
              <Text style={styles.hanzi}>{item.hanzi}</Text>
              <View style={styles.rowText}>
                <Text style={styles.english}>{item.english}</Text>
                <Text style={styles.reading}>{item.pinyin} · {item.jyutping}</Text>
                {item.exampleHanzi && (
                  <View style={styles.example}>
                    <Text style={styles.exampleHanzi}>{item.exampleHanzi}</Text>
                    <Text style={styles.exampleReading}>{exampleReading}</Text>
                    <Text style={styles.exampleEnglish}>{item.exampleEnglish}</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    back: { marginBottom: space.space16, alignSelf: 'flex-start' },
    backLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 28, marginBottom: space.space8 },
    description: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13, marginBottom: space.sectionGap },
    actions: { gap: space.space12, marginBottom: space.sectionGap },
    primaryButton: { backgroundColor: theme.fg, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    primaryLabel: { color: theme.bg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    secondaryButton: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      alignItems: 'center',
    },
    secondaryLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, letterSpacing: 1 },
    secondaryMeta: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space6 },
    sectionLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1, marginBottom: space.space12 },
    list: { gap: space.space12 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.rowGap,
      borderBottomWidth: border.hairline,
      borderBottomColor: theme.border,
      paddingBottom: space.space12,
    },
    hanzi: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 24, width: 64 },
    rowText: { flex: 1 },
    english: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13 },
    reading: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4 },
    example: { marginTop: space.space8, paddingTop: space.space8, borderTopWidth: border.hairline, borderTopColor: theme.border },
    exampleHanzi: { color: theme.fgDim, fontFamily: theme.displayFont, fontSize: 15 },
    exampleReading: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, marginTop: space.space4 },
    exampleEnglish: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4, fontStyle: 'italic' },
  });
}
