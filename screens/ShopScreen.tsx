import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import Mascot from '../components/Mascot';
import { ACCESSORIES } from '../lib/shopData';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Profile, Stats } from '../lib/types';

export default function ShopScreen({
  profile,
  stats,
  ownedAccessories,
  onBack,
  onPurchase,
  onEquip,
}: {
  profile: Profile;
  stats: Stats;
  ownedAccessories: string[];
  onBack: () => void;
  onPurchase: (accessoryId: string, cost: number) => void;
  onEquip: (accessoryId: string | null) => void;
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
        <Text style={styles.backLabel}>← PROFILE</Text>
      </AnimatedPressable>

      <View style={styles.header}>
        <Mascot theme={theme} accessoryId={profile.equippedAccessory} size={88} />
        <Text style={styles.coins}>🪙 {stats.coins}</Text>
      </View>

      <Text style={styles.title}>Shop</Text>
      <Text style={styles.subtitle}>Spend coins earned from lessons and games on mascot accessories.</Text>

      <AnimatedPressable
        style={[styles.item, !profile.equippedAccessory && styles.itemEquipped]}
        onPress={() => onEquip(null)}
      >
        <Text style={styles.itemEmoji}>🚫</Text>
        <Text style={styles.itemName}>None</Text>
        <Text style={styles.itemAction}>{!profile.equippedAccessory ? 'EQUIPPED' : 'EQUIP'}</Text>
      </AnimatedPressable>

      <View style={styles.grid}>
        {ACCESSORIES.map((accessory) => {
          const owned = ownedAccessories.includes(accessory.id);
          const equipped = profile.equippedAccessory === accessory.id;
          return (
            <AnimatedPressable
              key={accessory.id}
              style={[styles.item, equipped && styles.itemEquipped]}
              onPress={() => (owned ? onEquip(accessory.id) : onPurchase(accessory.id, accessory.cost))}
            >
              <Text style={styles.itemEmoji}>{accessory.emoji}</Text>
              <Text style={styles.itemName}>{accessory.name}</Text>
              {owned ? (
                <Text style={styles.itemAction}>{equipped ? 'EQUIPPED' : 'EQUIP'}</Text>
              ) : (
                <Text style={[styles.itemAction, stats.coins < accessory.cost && styles.itemActionDisabled]}>
                  🪙 {accessory.cost}
                </Text>
              )}
            </AnimatedPressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    back: { marginBottom: space.space16, alignSelf: 'flex-start' },
    backLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
    header: { alignItems: 'center', gap: space.space8, marginBottom: space.space16 },
    coins: { color: theme.secondary, fontFamily: theme.monoFont, fontSize: 18, fontWeight: '700' },
    title: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 28, textAlign: 'center' },
    subtitle: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center', marginTop: space.space8, marginBottom: space.sectionGap },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.space12 },
    item: {
      width: '31%',
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.space12,
      alignItems: 'center',
      marginBottom: space.space12,
    },
    itemEquipped: { borderColor: theme.primary },
    itemEmoji: { fontSize: 32 },
    itemName: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 11, marginTop: space.space6, textAlign: 'center' },
    itemAction: { color: theme.primary, fontFamily: theme.monoFont, fontSize: 11, fontWeight: '700', marginTop: space.space6 },
    itemActionDisabled: { color: theme.fgFaint },
  });
}
