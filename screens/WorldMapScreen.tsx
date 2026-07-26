import { useEffect, useRef, useState } from 'react';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import AnimatedPressable from '../components/AnimatedPressable';
import { Creature } from '../lib/creatures';
import { NPCS } from '../lib/npcs';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { GRID, GRID_HEIGHT, GRID_WIDTH } from '../lib/worldMap';

const TILE_EMOJI: Record<string, string> = {
  path: '',
  start: '',
  grass: '🌿',
  block: '',
};

const BG_PAGE = require('../assets/ui/bg-page.png');
const TREE_ICON = require('../assets/ui/map-tile-tree.png');
const FRAME_CORNER = require('../assets/ui/map-frame-corner.png');

function MapFrameCorners() {
  return (
    <>
      <Image source={FRAME_CORNER} style={cornerStyles.topLeft} resizeMode="contain" />
      <Image source={FRAME_CORNER} style={cornerStyles.topRight} resizeMode="contain" />
      <Image source={FRAME_CORNER} style={cornerStyles.bottomLeft} resizeMode="contain" />
      <Image source={FRAME_CORNER} style={cornerStyles.bottomRight} resizeMode="contain" />
    </>
  );
}

const cornerStyles = StyleSheet.create({
  base: { position: 'absolute', width: 40, height: 43 },
  topLeft: { position: 'absolute', top: -6, left: -6, width: 40, height: 43 },
  topRight: { position: 'absolute', top: -6, right: -6, width: 40, height: 43, transform: [{ scaleX: -1 }] },
  bottomLeft: { position: 'absolute', bottom: -6, left: -6, width: 40, height: 43, transform: [{ scaleY: -1 }] },
  bottomRight: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 40,
    height: 43,
    transform: [{ scaleX: -1 }, { scaleY: -1 }],
  },
});

export default function WorldMapScreen({
  position,
  activeCreature,
  caughtCount,
  onMove,
  onBack,
}: {
  position: { x: number; y: number };
  activeCreature: Creature;
  caughtCount: number;
  onMove: (dx: number, dy: number) => void;
  onBack: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const styles = makeStyles(theme);
  const [stepTrigger, setStepTrigger] = useState(0);
  const lastPosition = useRef(position);

  useEffect(() => {
    if (lastPosition.current.x !== position.x || lastPosition.current.y !== position.y) {
      setStepTrigger((t) => t + 1);
      lastPosition.current = position;
    }
  }, [position]);

  function move(dx: number, dy: number) {
    onMove(dx, dy);
  }

  const mapSection = (
    <>
      <View style={styles.hud}>
        <MapFrameCorners />
        <View>
          <AnimatedPressable onPress={onBack} style={styles.back}>
            <Text style={styles.backLabel}>← BOOKMARKS</Text>
          </AnimatedPressable>
          <Text style={styles.title}>World Map</Text>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.creatureRow}>
            <Image source={activeCreature.image} style={styles.creatureThumb} resizeMode="contain" />
            <Text style={styles.creatureLine}>{activeCreature.name}</Text>
          </View>
          <Text style={styles.caughtLine}>{caughtCount}/12 caught</Text>
        </View>
      </View>

      <View style={styles.grid}>
        <MapFrameCorners />
        {GRID.map((row, y) => (
          <View key={y} style={styles.row}>
            {row.map((tile, x) => {
              const isPlayer = position.x === x && position.y === y;
              const npc = tile === 'npc' ? NPCS.find((n) => n.x === x && n.y === y) : undefined;
              const sparklePhase = (x * 13 + y * 7) % 5;
              return (
                <View
                  key={x}
                  style={[
                    styles.tile,
                    tile === 'grass' && styles.tileGrass,
                    tile === 'block' && styles.tileBlock,
                    (tile === 'path' || tile === 'start') && styles.tilePath,
                  ]}
                >
                  {tile === 'block' && (
                    <>
                      <View style={styles.treeShadow} />
                      <Image source={TREE_ICON} style={styles.treeIcon} resizeMode="contain" />
                    </>
                  )}
                  {tile === 'grass' && !isPlayer && !npc && (
                    <MotiView
                      style={styles.grassSparkle}
                      from={{ opacity: 0.15 }}
                      animate={{ opacity: 0.6 }}
                      transition={{
                        type: 'timing',
                        duration: 900,
                        loop: true,
                        repeatReverse: true,
                        delay: sparklePhase * 220,
                      }}
                    >
                      <Text style={styles.grassSparkleGlyph}>✦</Text>
                    </MotiView>
                  )}
                  {npc && (
                    <MotiView
                      style={styles.npcBounce}
                      from={{ translateY: 0 }}
                      animate={{ translateY: -4 }}
                      transition={{ type: 'timing', duration: 480, loop: true, repeatReverse: true }}
                    >
                      <Text style={styles.npcIndicator}>❗</Text>
                    </MotiView>
                  )}
                  {isPlayer ? (
                    <MotiView
                      key={stepTrigger}
                      style={styles.playerGlow}
                      from={{ scale: 0.7 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 8 }}
                    >
                      <View style={[styles.playerRing, { borderColor: theme.secondary }]} />
                      <Text style={styles.tileEmoji}>🧍</Text>
                    </MotiView>
                  ) : npc ? (
                    <Image source={npc.image} style={styles.npcThumb} resizeMode="contain" />
                  ) : (
                    <Text style={styles.tileEmoji}>{TILE_EMOJI[tile]}</Text>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={styles.hint}>Walk into 🌿 grass for a wild encounter, or visit a villager to chat.</Text>
    </>
  );

  const dpadSection = (
    <View style={styles.dpad}>
      <View style={styles.dpadRow}>
        <View style={styles.dpadSpacer} />
        <AnimatedPressable style={styles.dpadButton} onPress={() => move(0, -1)}>
          <Text style={styles.dpadLabel}>▲</Text>
        </AnimatedPressable>
        <View style={styles.dpadSpacer} />
      </View>
      <View style={styles.dpadRow}>
        <AnimatedPressable style={styles.dpadButton} onPress={() => move(-1, 0)}>
          <Text style={styles.dpadLabel}>◀</Text>
        </AnimatedPressable>
        <View style={styles.dpadSpacer} />
        <AnimatedPressable style={styles.dpadButton} onPress={() => move(1, 0)}>
          <Text style={styles.dpadLabel}>▶</Text>
        </AnimatedPressable>
      </View>
      <View style={styles.dpadRow}>
        <View style={styles.dpadSpacer} />
        <AnimatedPressable style={styles.dpadButton} onPress={() => move(0, 1)}>
          <Text style={styles.dpadLabel}>▼</Text>
        </AnimatedPressable>
        <View style={styles.dpadSpacer} />
      </View>
    </View>
  );

  if (isLandscape) {
    return (
      <ImageBackground source={BG_PAGE} style={styles.bgFill} resizeMode="cover">
        <View style={[styles.containerLandscape, { paddingTop: insets.top + space.space12 }]}>
          <ScrollView
            style={styles.mapScrollLandscape}
            contentContainerStyle={styles.mapScrollContentLandscape}
            showsVerticalScrollIndicator={false}
          >
            {mapSection}
          </ScrollView>
          <View style={styles.dpadColumnLandscape}>{dpadSection}</View>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground source={BG_PAGE} style={styles.bgFill} resizeMode="cover">
      <ScrollView
        style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
        contentContainerStyle={styles.contentPortrait}
        showsVerticalScrollIndicator={false}
      >
        {mapSection}
        {dpadSection}
      </ScrollView>
    </ImageBackground>
  );
}

function makeStyles(theme: Theme) {
  const tileSize = 44;
  return StyleSheet.create({
    bgFill: { flex: 1, backgroundColor: theme.bg },
    container: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: space.screenPadding },
    contentPortrait: { alignItems: 'center', paddingBottom: space.space24 },
    containerLandscape: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: 'transparent',
      paddingHorizontal: space.screenPadding,
      gap: space.space16,
    },
    mapScrollLandscape: { flex: 1 },
    mapScrollContentLandscape: { alignItems: 'center', paddingBottom: space.space16 },
    dpadColumnLandscape: { justifyContent: 'center', paddingHorizontal: space.space8 },
    hud: {
      position: 'relative',
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      paddingVertical: space.space12,
      paddingHorizontal: space.space16,
      marginBottom: space.space20,
    },
    back: { marginBottom: space.space6, alignSelf: 'flex-start' },
    backLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 10, letterSpacing: 1 },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 22 },
    headerStats: { alignItems: 'flex-end' },
    creatureRow: { flexDirection: 'row', alignItems: 'center', gap: space.space6 },
    creatureThumb: { width: 22, height: 22 },
    creatureLine: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    caughtLine: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4 },
    grid: {
      position: 'relative',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.space8,
    },
    row: { flexDirection: 'row' },
    tile: {
      position: 'relative',
      width: tileSize,
      height: tileSize,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.bg,
      margin: 2,
      borderRadius: radius.chip,
      overflow: 'visible',
    },
    tileGrass: { backgroundColor: theme.mode === 'dark' ? '#1f3a2e' : '#dff2df' },
    tileBlock: { backgroundColor: theme.border },
    tilePath: { backgroundColor: theme.bg },
    treeShadow: {
      position: 'absolute',
      bottom: 4,
      width: 24,
      height: 8,
      borderRadius: 12,
      backgroundColor: 'rgba(0,0,0,0.18)',
    },
    tileEmoji: { fontSize: 20 },
    treeIcon: { position: 'absolute', width: 38, height: 38 },
    npcThumb: { width: 34, height: 34 },
    grassSparkle: { position: 'absolute', top: 2, right: 4 },
    grassSparkleGlyph: { fontSize: 8, color: '#ffffff' },
    npcBounce: { position: 'absolute', top: -10, alignSelf: 'center' },
    npcIndicator: { fontSize: 12 },
    playerGlow: { alignItems: 'center', justifyContent: 'center' },
    playerRing: {
      position: 'absolute',
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 2,
      opacity: 0.7,
    },
    hint: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, textAlign: 'center', marginTop: space.space20, marginBottom: space.space16, maxWidth: 280 },
    dpad: { gap: space.space8, alignItems: 'center' },
    dpadRow: { flexDirection: 'row', gap: space.space8 },
    dpadButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: border.hairline,
      borderColor: theme.secondary,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dpadSpacer: { width: 56, height: 56 },
    dpadLabel: { color: theme.bgAlt, fontSize: 20, fontWeight: '700' },
  });
}
