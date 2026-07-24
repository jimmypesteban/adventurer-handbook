import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  block: '🌳',
};

export default function WorldMapScreen({
  position,
  activeCreature,
  caughtCount,
  onMove,
}: {
  position: { x: number; y: number };
  activeCreature: Creature;
  caughtCount: number;
  onMove: (dx: number, dy: number) => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  return (
    <View style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}>
      <View style={styles.header}>
        <Text style={styles.title}>World Map</Text>
        <View style={styles.headerStats}>
          <Text style={styles.creatureLine}>{activeCreature.emoji} {activeCreature.name}</Text>
          <Text style={styles.caughtLine}>{caughtCount}/12 caught</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {GRID.map((row, y) => (
          <View key={y} style={styles.row}>
            {row.map((tile, x) => {
              const isPlayer = position.x === x && position.y === y;
              const npc = tile === 'npc' ? NPCS.find((n) => n.x === x && n.y === y) : undefined;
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
                  <Text style={styles.tileEmoji}>
                    {isPlayer ? '🧍' : npc ? npc.emoji : TILE_EMOJI[tile]}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <Text style={styles.hint}>Walk into 🌿 grass for a wild encounter, or visit a villager to chat.</Text>

      <View style={styles.dpad}>
        <View style={styles.dpadRow}>
          <View style={styles.dpadSpacer} />
          <AnimatedPressable style={styles.dpadButton} onPress={() => onMove(0, -1)}>
            <Text style={styles.dpadLabel}>▲</Text>
          </AnimatedPressable>
          <View style={styles.dpadSpacer} />
        </View>
        <View style={styles.dpadRow}>
          <AnimatedPressable style={styles.dpadButton} onPress={() => onMove(-1, 0)}>
            <Text style={styles.dpadLabel}>◀</Text>
          </AnimatedPressable>
          <View style={styles.dpadSpacer} />
          <AnimatedPressable style={styles.dpadButton} onPress={() => onMove(1, 0)}>
            <Text style={styles.dpadLabel}>▶</Text>
          </AnimatedPressable>
        </View>
        <View style={styles.dpadRow}>
          <View style={styles.dpadSpacer} />
          <AnimatedPressable style={styles.dpadButton} onPress={() => onMove(0, 1)}>
            <Text style={styles.dpadLabel}>▼</Text>
          </AnimatedPressable>
          <View style={styles.dpadSpacer} />
        </View>
      </View>
    </View>
  );
}

function makeStyles(theme: Theme) {
  const tileSize = 44;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding, alignItems: 'center' },
    header: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: space.space20 },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 26 },
    headerStats: { alignItems: 'flex-end' },
    creatureLine: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    caughtLine: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space4 },
    grid: { backgroundColor: theme.bgAlt, borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.space8 },
    row: { flexDirection: 'row' },
    tile: {
      width: tileSize,
      height: tileSize,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.bg,
      margin: 2,
      borderRadius: radius.chip,
    },
    tileGrass: { backgroundColor: '#dff2df' },
    tileBlock: { backgroundColor: theme.border },
    tilePath: { backgroundColor: theme.bg },
    tileEmoji: { fontSize: 20 },
    hint: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, textAlign: 'center', marginTop: space.space20, marginBottom: space.space16, maxWidth: 280 },
    dpad: { gap: space.space8, alignItems: 'center' },
    dpadRow: { flexDirection: 'row', gap: space.space8 },
    dpadButton: {
      width: 56,
      height: 56,
      borderRadius: radius.card,
      backgroundColor: theme.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dpadSpacer: { width: 56, height: 56 },
    dpadLabel: { color: theme.bgAlt, fontSize: 20, fontWeight: '700' },
  });
}
