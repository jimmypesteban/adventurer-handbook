import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Profile, Track } from '../lib/types';

const OPTIONS: { track: Track; label: string; hint: string }[] = [
  { track: 'mandarin', label: 'Mandarin', hint: 'Pinyin romanization · zh-CN audio' },
  { track: 'cantonese', label: 'Cantonese', hint: 'Jyutping romanization · zh-HK audio' },
];

export default function OnboardingScreen({ onComplete }: { onComplete: (profile: Profile) => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  function choose(track: Track) {
    onComplete({ track, createdAt: new Date().toISOString(), equippedAccessory: null });
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Adventurer Handbook</Text>
      <Text style={styles.subtitle}>Which reading do you want to start with? You can switch anytime.</Text>
      <View style={styles.options}>
        {OPTIONS.map((opt) => (
          <AnimatedPressable key={opt.track} style={styles.option} onPress={() => choose(opt.track)}>
            <Text style={styles.optionLabel}>{opt.label}</Text>
            <Text style={styles.optionHint}>{opt.hint}</Text>
          </AnimatedPressable>
        ))}
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { paddingBottom: space.space16 },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 32, marginBottom: space.space12 },
    subtitle: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13, lineHeight: 20, marginBottom: space.sectionGap },
    options: { gap: space.space16 },
    option: {
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
    },
    optionLabel: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 20, marginBottom: space.space6 },
    optionHint: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12 },
  });
}
