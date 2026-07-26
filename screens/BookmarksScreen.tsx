import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import OrnateCorners from '../components/OrnateCorners';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';

export type BookmarkKey = 'lessons' | 'games' | 'stories' | 'world' | 'talk';

const ENTRIES: { key: BookmarkKey; icon: number; label: string; description: string }[] = [
  { key: 'lessons', icon: require('../assets/ui/lessons-icon.png'), label: 'Lessons', description: 'Vocab units, reading cards, and quizzes.' },
  { key: 'games', icon: require('../assets/ui/games-icon.png'), label: 'Games', description: 'Quick-fire match rounds for each unit.' },
  { key: 'stories', icon: require('../assets/ui/stories-icon.png'), label: 'Stories', description: 'Listen along, then read it back.' },
  { key: 'world', icon: require('../assets/ui/world-icon.png'), label: 'World', description: 'Explore the map, meet villagers, catch creatures.' },
  { key: 'talk', icon: require('../assets/ui/talk-icon.png'), label: 'Talk', description: 'Practice speaking with an AI conversation partner.' },
];

export default function BookmarksScreen({ onSelect }: { onSelect: (key: BookmarkKey) => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + space.screenTopInset, paddingHorizontal: space.screenPadding, paddingBottom: space.screenPadding }}
    >
      <Text style={styles.title}>Bookmarks</Text>
      <Text style={styles.subtitle}>Jump to any section of your journal.</Text>

      <View style={styles.list}>
        {ENTRIES.map((entry) => (
          <AnimatedPressable key={entry.key} style={styles.card} onPress={() => onSelect(entry.key)}>
            <OrnateCorners theme={theme} />
            <Image source={entry.icon} style={styles.cardIcon} resizeMode="contain" />
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>{entry.label}</Text>
              <Text style={styles.cardDescription}>{entry.description}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </AnimatedPressable>
        ))}
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 28, marginBottom: space.space8 },
    subtitle: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginBottom: space.sectionGap },
    list: { gap: space.space16 },
    card: {
      position: 'relative',
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.space12,
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
    },
    cardIcon: { width: 40, height: 40 },
    cardText: { flex: 1 },
    cardTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18 },
    cardDescription: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space4 },
    chevron: { color: theme.fgFaint, fontSize: 22 },
  });
}
