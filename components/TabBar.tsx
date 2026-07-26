import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from './AnimatedPressable';
import { Theme, useTheme } from '../lib/theme';
import { border, space } from '../lib/tokens';

export type TabKey = 'home' | 'bookmarks' | 'profile';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'HOMEPAGE' },
  { key: 'bookmarks', label: 'BOOKMARKS' },
  { key: 'profile', label: 'PROFILE' },
];

export default function TabBar({ active, onChange }: { active: TabKey; onChange: (tab: TabKey) => void }) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const styles = makeStyles(theme);
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + space.space8 }]}>
      {TABS.map((tab) => (
        <AnimatedPressable key={tab.key} style={styles.tab} onPress={() => onChange(tab.key)}>
          <Text style={[styles.label, active === tab.key && styles.labelActive]}>{tab.label}</Text>
          {active === tab.key && <View style={styles.seal} />}
        </AnimatedPressable>
      ))}
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      borderTopWidth: border.hairline,
      borderTopColor: theme.border,
      borderStyle: 'dashed',
      backgroundColor: theme.bgAlt,
      paddingTop: space.rowGap,
    },
    tab: { flex: 1, alignItems: 'center', gap: space.space6 },
    label: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, letterSpacing: 1 },
    labelActive: { color: theme.accent },
    seal: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.accent },
  });
}
