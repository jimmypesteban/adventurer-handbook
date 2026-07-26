import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MotiView } from 'moti';
import { Theme } from '../lib/theme';

const SPARKLE_COUNT = 10;

/**
 * Fires a radiating gold sparkle burst whenever `trigger` changes to a new
 * non-zero value. Drop it (absolutely, `pointerEvents="none"`) inside a
 * `position: relative` container — e.g. a card that just got answered right.
 */
export default function SparkleBurst({ trigger, theme }: { trigger: number; theme: Theme }) {
  const sparkles = useMemo(
    () =>
      Array.from({ length: SPARKLE_COUNT }, (_, i) => {
        const angle = (i / SPARKLE_COUNT) * Math.PI * 2 + Math.random() * 0.3;
        const distance = 42 + Math.random() * 24;
        return { dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance };
      }),
    [trigger]
  );

  if (!trigger) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      {sparkles.map((s, i) => (
        <MotiView
          key={`${trigger}-${i}`}
          from={{ opacity: 1, scale: 1, translateX: 0, translateY: 0 }}
          animate={{ opacity: 0, scale: 0.2, translateX: s.dx, translateY: s.dy }}
          transition={{ type: 'timing', duration: 600, delay: i * 12 }}
          style={styles.sparkle}
        >
          <Text style={[styles.glyph, { color: theme.accent }]}>✓</Text>
        </MotiView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  sparkle: { position: 'absolute' },
  glyph: { fontSize: 14 },
});
