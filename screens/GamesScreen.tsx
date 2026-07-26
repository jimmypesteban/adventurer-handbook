import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { UNITS } from '../lib/vocabData';
import { UnitProgress } from '../lib/types';

export default function GamesScreen({
  progress,
  onPlayUnit,
  onBack,
}: {
  progress: Record<string, UnitProgress>;
  onPlayUnit: (unitId: string) => void;
  onBack: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + space.screenTopInset, paddingHorizontal: space.screenPadding, paddingBottom: space.screenPadding }}
    >
      <AnimatedPressable onPress={onBack} style={styles.back}>
        <Text style={styles.backLabel}>← BOOKMARKS</Text>
      </AnimatedPressable>
      <Text style={styles.title}>Match game</Text>
      <Text style={styles.subtitle}>Quick-fire rounds — pick the right meaning before moving on.</Text>

      <View style={styles.list}>
        {UNITS.map((unit) => {
          const best = progress[unit.id]?.bestMatchScore ?? null;
          return (
            <AnimatedPressable key={unit.id} style={styles.card} onPress={() => onPlayUnit(unit.id)}>
              <Text style={styles.cardTitle}>{unit.title}</Text>
              <Text style={styles.cardMeta}>
                {unit.items.length} words{best != null ? ` · best ${best}/${unit.items.length}` : ''}
              </Text>
            </AnimatedPressable>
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
    subtitle: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginBottom: space.sectionGap },
    list: { gap: space.space16 },
    card: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding },
    cardTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18 },
    cardMeta: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space6 },
  });
}
