import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import Mascot from '../components/Mascot';
import OrnateCorners from '../components/OrnateCorners';
import XpBar from '../components/XpBar';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { UNITS } from '../lib/vocabData';
import { Profile, Stats, UnitProgress } from '../lib/types';

export default function HomeScreen({
  profile,
  stats,
  progress,
  onSelectUnit,
}: {
  profile: Profile;
  stats: Stats;
  progress: Record<string, UnitProgress>;
  onSelectUnit: (unitId: string) => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + space.screenTopInset, paddingHorizontal: space.screenPadding, paddingBottom: space.screenPadding }}
    >
      <View style={styles.header}>
        <Mascot theme={theme} accessoryId={profile.equippedAccessory} size={64} />
        <View style={styles.headerText}>
          <Text style={styles.title}>Units</Text>
          <Text style={styles.trackLine}>
            Track: {profile.track === 'mandarin' ? 'Mandarin (Pinyin)' : 'Cantonese (Jyutping)'}
          </Text>
        </View>
        <View style={styles.streak}>
          <Text style={styles.streakValue}>🔥{stats.streak}</Text>
          <Text style={styles.coinsValue}>🪙{stats.coins}</Text>
        </View>
      </View>

      <View style={styles.xpCard}>
        <XpBar theme={theme} totalXp={stats.totalXp} />
      </View>

      <View style={styles.list}>
        {UNITS.map((unit) => {
          const unitProgress = progress[unit.id];
          const done = unitProgress?.lessonComplete;
          return (
            <AnimatedPressable key={unit.id} style={styles.card} onPress={() => onSelectUnit(unit.id)}>
              <OrnateCorners theme={theme} />
              <View style={styles.cardRow}>
                <Text style={styles.cardTitle}>{unit.title}</Text>
                {done && <Text style={styles.badge}>DONE</Text>}
              </View>
              <Text style={styles.cardDescription}>{unit.description}</Text>
              <Text style={styles.cardMeta}>
                {unit.items.length} words
                {unitProgress?.bestMatchScore != null ? ` · best match ${unitProgress.bestMatchScore}` : ''}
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
    header: { flexDirection: 'row', alignItems: 'center', gap: space.rowGap },
    headerText: { flex: 1 },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 28 },
    trackLine: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4 },
    streak: { alignItems: 'flex-end', gap: space.space4 },
    streakValue: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 16, fontWeight: '700' },
    coinsValue: { color: theme.secondary, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    xpCard: {
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      marginTop: space.space20,
      marginBottom: space.sectionGap,
    },
    list: { gap: space.space16 },
    card: {
      position: 'relative',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
    },
    cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18 },
    badge: { color: theme.success, fontFamily: theme.monoFont, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
    cardDescription: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space6 },
    cardMeta: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space8 },
  });
}
