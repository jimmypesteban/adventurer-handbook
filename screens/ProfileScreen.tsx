import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import Mascot from '../components/Mascot';
import XpBar from '../components/XpBar';
import { BADGES, computeEarnedBadgeIds } from '../lib/badges';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Profile, Stats, Track, UnitProgress } from '../lib/types';

export default function ProfileScreen({
  profile,
  stats,
  progress,
  onChangeTrack,
  onRetakeOnboarding,
  onOpenShop,
}: {
  profile: Profile;
  stats: Stats;
  progress: Record<string, UnitProgress>;
  onChangeTrack: (track: Track) => void;
  onRetakeOnboarding: () => void;
  onOpenShop: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const accuracy = stats.totalReviews > 0 ? Math.round((stats.totalCorrect / stats.totalReviews) * 100) : 0;
  const earnedBadgeIds = computeEarnedBadgeIds(stats, progress);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + space.screenTopInset, paddingHorizontal: space.screenPadding, paddingBottom: space.screenPadding }}
    >
      <View style={styles.header}>
        <Mascot theme={theme} accessoryId={profile.equippedAccessory} size={72} />
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.xpCard}>
        <XpBar theme={theme} totalXp={stats.totalXp} />
      </View>

      <AnimatedPressable style={styles.shopButton} onPress={onOpenShop}>
        <Text style={styles.shopLabel}>🪙 {stats.coins} · Visit the Shop</Text>
      </AnimatedPressable>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stats.streak}</Text>
          <Text style={styles.statLabel}>STREAK</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stats.bestStreak}</Text>
          <Text style={styles.statLabel}>BEST</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{accuracy}%</Text>
          <Text style={styles.statLabel}>ACCURACY</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Badges ({earnedBadgeIds.length}/{BADGES.length})</Text>
      <View style={styles.badgeGrid}>
        {BADGES.map((badge) => {
          const earned = earnedBadgeIds.includes(badge.id);
          return (
            <View key={badge.id} style={[styles.badgeCard, !earned && styles.badgeCardLocked]}>
              <Text style={[styles.badgeEmoji, !earned && styles.badgeEmojiLocked]}>{badge.emoji}</Text>
              <Text style={styles.badgeTitle}>{badge.title}</Text>
              <Text style={styles.badgeDescription}>{badge.description}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Track</Text>
      <View style={styles.trackRow}>
        {(['mandarin', 'cantonese'] as Track[]).map((track) => (
          <AnimatedPressable
            key={track}
            style={[styles.trackButton, profile.track === track && styles.trackButtonActive]}
            onPress={() => onChangeTrack(track)}
          >
            <Text style={[styles.trackLabel, profile.track === track && styles.trackLabelActive]}>
              {track === 'mandarin' ? 'Mandarin' : 'Cantonese'}
            </Text>
          </AnimatedPressable>
        ))}
      </View>

      <AnimatedPressable style={styles.resetButton} onPress={onRetakeOnboarding}>
        <Text style={styles.resetLabel}>RESET ONBOARDING</Text>
      </AnimatedPressable>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: space.rowGap, marginBottom: space.sectionGap },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 28 },
    xpCard: {
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      marginBottom: space.space16,
    },
    shopButton: {
      backgroundColor: theme.secondary,
      borderRadius: radius.card,
      padding: space.cardPadding,
      alignItems: 'center',
      marginBottom: space.sectionGap,
    },
    shopLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 14, fontWeight: '700' },
    statsRow: { flexDirection: 'row', gap: space.space12, marginBottom: space.sectionGap },
    statBox: {
      flex: 1,
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      alignItems: 'center',
    },
    statValue: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 22 },
    statLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, letterSpacing: 1, marginTop: space.space6 },
    sectionLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1, marginBottom: space.space12 },
    badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.space12, marginBottom: space.sectionGap },
    badgeCard: {
      width: '31%',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.space12,
      alignItems: 'center',
    },
    badgeCardLocked: { opacity: 0.4 },
    badgeEmoji: { fontSize: 28 },
    badgeEmojiLocked: { opacity: 0.5 },
    badgeTitle: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 11, fontWeight: '700', marginTop: space.space6, textAlign: 'center' },
    badgeDescription: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 9, marginTop: space.space4, textAlign: 'center' },
    trackRow: { flexDirection: 'row', gap: space.space12, marginBottom: space.sectionGap },
    trackButton: { flex: 1, backgroundColor: theme.bgAlt, borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    trackButtonActive: { borderColor: theme.primary, borderWidth: border.hairline },
    trackLabel: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13 },
    trackLabelActive: { color: theme.primary, fontWeight: '700' },
    resetButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    resetLabel: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
  });
}
