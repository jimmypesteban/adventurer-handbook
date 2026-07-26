import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MotiView } from 'moti';

const COVER_COLOR = '#2a2318';
const COVER_COLOR_DARK = '#1a1610';
const TRIM_COLOR = '#c9a227';
const INK_COLOR = '#e8d9b5';
const PAGE_EDGE_COLOR = '#e8dbb8';

const OPEN_DELAY = 450;
const OPEN_DURATION = 850;
const TOTAL_DURATION = OPEN_DELAY + OPEN_DURATION + 150;

/** A leather journal front cover that flips open like a page turning, pivoting on the left-edge spine. */
export default function BookIntro({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, TOTAL_DURATION);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <View style={styles.pageEdge} />
      <MotiView
        style={[styles.cover, { transformOrigin: 'left center' }]}
        from={{ rotateY: '0deg', perspective: 1200 }}
        animate={{ rotateY: '-175deg', perspective: 1200 }}
        transition={{ type: 'timing', duration: OPEN_DURATION, delay: OPEN_DELAY }}
      >
        <View style={styles.spine} />
        <View style={styles.emblemRing}>
          <View style={styles.emblemDot} />
        </View>
        <Text style={styles.title}>ADVENTURER{'\n'}HANDBOOK</Text>
        <Text style={styles.subtitle}>— a field journal —</Text>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, zIndex: 999, elevation: 999, backgroundColor: COVER_COLOR_DARK },
  pageEdge: {
    position: 'absolute',
    top: 6,
    right: 0,
    bottom: 6,
    width: 8,
    backgroundColor: PAGE_EDGE_COLOR,
  },
  cover: {
    backfaceVisibility: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COVER_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: TRIM_COLOR,
  },
  spine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: TRIM_COLOR,
    opacity: 0.6,
  },
  emblemRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: TRIM_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emblemDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: TRIM_COLOR },
  title: {
    color: INK_COLOR,
    fontFamily: 'HYWenHei_85W_Heavy',
    fontSize: 24,
    letterSpacing: 3,
    textAlign: 'center',
    lineHeight: 34,
  },
  subtitle: {
    color: TRIM_COLOR,
    fontFamily: 'HYWenHei_55W_Book',
    fontSize: 12,
    letterSpacing: 2,
    marginTop: 10,
  },
});
