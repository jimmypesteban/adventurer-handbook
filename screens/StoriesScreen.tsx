import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import StoryIllustration from '../components/StoryIllustration';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { STORIES } from '../lib/storyData';

export default function StoriesScreen({
  onSelectStory,
  onBack,
}: {
  onSelectStory: (storyId: string) => void;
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
      <Text style={styles.title}>Stories</Text>
      <Text style={styles.subtitle}>Listen along, then read it back — tap a sentence's card to hear it.</Text>

      <View style={styles.list}>
        {STORIES.map((story) => (
          <AnimatedPressable key={story.id} style={styles.card} onPress={() => onSelectStory(story.id)}>
            <View style={styles.cardRow}>
              <StoryIllustration id={story.sentences[0].illustration} color={theme.fg} size={48} />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{story.title}</Text>
                <Text style={styles.cardDescription}>{story.description}</Text>
                <Text style={styles.cardMeta}>{story.sentences.length} sentences</Text>
              </View>
            </View>
          </AnimatedPressable>
        ))}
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
    cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.rowGap },
    cardText: { flex: 1 },
    cardTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18 },
    cardDescription: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space6 },
    cardMeta: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space8 },
  });
}
