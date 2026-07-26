import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnimatedPressable from '../components/AnimatedPressable';
import OrnateCorners from '../components/OrnateCorners';
import { getCreature } from '../lib/creatures';
import { Npc } from '../lib/npcs';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export default function NpcDialogueScreen({
  npc,
  relationship,
  giftClaimed,
  onAskDirections,
  onChat,
  onClaimGift,
  onLeave,
}: {
  npc: Npc;
  relationship: number;
  giftClaimed: boolean;
  onAskDirections: () => void;
  onChat: () => void;
  onClaimGift: () => void;
  onLeave: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);
  const [message, setMessage] = useState(`Hi, I'm ${npc.name}!`);

  const canClaimGift = npc.giftAtRelationship != null && npc.giftCreatureId && !giftClaimed && relationship >= npc.giftAtRelationship;
  const giftCreature = npc.giftCreatureId ? getCreature(npc.giftCreatureId) : undefined;

  function askDirections() {
    setMessage(npc.directionsLine);
    onAskDirections();
  }

  function chat() {
    setMessage(pickRandom(npc.chatLines));
    onChat();
  }

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <AnimatedPressable onPress={onLeave} style={styles.back}>
        <Text style={styles.backLabel}>← MAP</Text>
      </AnimatedPressable>

      <View style={styles.cardArea}>
        <View style={styles.portraitFrame}>
          <OrnateCorners theme={theme} />
          <Image source={npc.image} style={styles.portraitImage} resizeMode="contain" />
        </View>
        <Text style={styles.name}>{npc.name}</Text>
        <Text style={styles.relationship}>{'💗'.repeat(Math.min(relationship, 5))}{'🤍'.repeat(Math.max(0, 5 - relationship))}</Text>

        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>

        {canClaimGift && giftCreature && (
          <AnimatedPressable style={styles.giftButton} onPress={onClaimGift}>
            <Text style={styles.giftLabel}>🎁 {giftCreature.name} wants to join you!</Text>
          </AnimatedPressable>
        )}

        <View style={styles.actions}>
          <AnimatedPressable style={styles.secondaryButton} onPress={askDirections}>
            <Text style={styles.secondaryLabel}>Ask for Directions</Text>
          </AnimatedPressable>
          <AnimatedPressable style={styles.primaryButton} onPress={chat}>
            <Text style={styles.primaryLabel}>Chat</Text>
          </AnimatedPressable>
        </View>
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    back: { marginBottom: space.space16, alignSelf: 'flex-start' },
    backLabel: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 11, letterSpacing: 1 },
    cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.space16 },
    portraitFrame: {
      position: 'relative',
      width: 140,
      height: 140,
      borderRadius: radius.card,
      borderWidth: border.hairline,
      borderColor: theme.border,
      backgroundColor: theme.bgAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    portraitImage: { width: 116, height: 116 },
    name: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 22 },
    relationship: { fontSize: 16 },
    speechBubble: {
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.cardPadding,
      maxWidth: 300,
    },
    speechText: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13, textAlign: 'center' },
    giftButton: {
      backgroundColor: theme.secondary,
      borderRadius: radius.card,
      paddingVertical: space.space12,
      paddingHorizontal: space.space20,
    },
    giftLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    actions: { flexDirection: 'row', gap: space.space12, marginTop: space.space12 },
    primaryButton: { backgroundColor: theme.primary, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space24 },
    primaryLabel: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    secondaryButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space16 },
    secondaryLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 13 },
  });
}
