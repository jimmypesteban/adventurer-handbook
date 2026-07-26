import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import { SCENARIOS } from '../lib/scenarios';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';

export default function TalkScreen({
  onStartFreeChat,
  onStartScenario,
  onBack,
}: {
  onStartFreeChat: () => void;
  onStartScenario: (scenarioId: string) => void;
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
      <Text style={styles.title}>Talk</Text>
      <Text style={styles.subtitle}>Practice speaking with an AI conversation partner.</Text>

      <AnimatedPressable style={styles.freeChatCard} onPress={onStartFreeChat}>
        <Text style={styles.freeChatEmoji}>💬</Text>
        <Text style={styles.freeChatTitle}>Free Chat</Text>
        <Text style={styles.freeChatDescription}>Talk about anything, at your own pace.</Text>
      </AnimatedPressable>

      <Text style={styles.sectionLabel}>Roleplay Scenarios</Text>
      <View style={styles.grid}>
        {SCENARIOS.map((scenario) => (
          <AnimatedPressable key={scenario.id} style={styles.card} onPress={() => onStartScenario(scenario.id)}>
            <Text style={styles.cardEmoji}>{scenario.emoji}</Text>
            <Text style={styles.cardTitle}>{scenario.title}</Text>
            <Text style={styles.cardDescription}>{scenario.description}</Text>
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
    freeChatCard: {
      backgroundColor: theme.primary,
      borderRadius: radius.card,
      padding: space.cardPadding,
      alignItems: 'center',
      marginBottom: space.sectionGap,
    },
    freeChatEmoji: { fontSize: 32 },
    freeChatTitle: { color: theme.bgAlt, fontFamily: theme.displayFont, fontSize: 20, marginTop: space.space8 },
    freeChatDescription: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4, textAlign: 'center' },
    sectionLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1, marginBottom: space.space12 },
    grid: { gap: space.space16 },
    card: { backgroundColor: theme.bgAlt, borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding },
    cardEmoji: { fontSize: 28 },
    cardTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 18, marginTop: space.space6 },
    cardDescription: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, marginTop: space.space4 },
  });
}
