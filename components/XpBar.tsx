import { StyleSheet, Text, View } from 'react-native';
import { levelFromXp, xpForNextLevel, xpIntoCurrentLevel } from '../lib/gamification';
import { Theme } from '../lib/theme';
import { radius, space } from '../lib/tokens';

export default function XpBar({ theme, totalXp }: { theme: Theme; totalXp: number }) {
  const level = levelFromXp(totalXp);
  const into = xpIntoCurrentLevel(totalXp);
  const need = xpForNextLevel();
  const pct = Math.round((into / need) * 100);
  const styles = makeStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.level}>LEVEL {level}</Text>
        <Text style={styles.xpLabel}>{into}/{need} XP</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { gap: space.space6 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    level: { color: theme.primary, fontFamily: theme.monoFont, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
    xpLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11 },
    track: { height: 10, backgroundColor: theme.border, borderRadius: radius.chip },
    fill: { height: 10, backgroundColor: theme.primary, borderRadius: radius.chip },
  });
}
