import { useMemo, useState } from 'react';
import { Image, ImageSourcePropType, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import AnimatedPressable from '../components/AnimatedPressable';
import OrnateCorners from '../components/OrnateCorners';
import SparkleBurst from '../components/SparkleBurst';
import { BattleCreature, catchChance, enemyAttackDamage, playerAttackDamage, rollCatch } from '../lib/battle';
import { isTonePracticeSupported, recordAndAnalyzeTone } from '../lib/pitch';
import { isSingleSyllable, toneOfSyllable } from '../lib/pinyin';
import { Theme, useTheme } from '../lib/theme';
import { border, radius, space } from '../lib/tokens';
import { Track, VocabItem } from '../lib/types';
import { UNITS } from '../lib/vocabData';

type Phase = 'battling' | 'won' | 'caught' | 'brokeFree' | 'lost';
type SpecialStatus = 'idle' | 'listening' | 'error';
type Combatant = 'wild' | 'player';
type HitFlash = { target: Combatant; key: number };
type DamageFloat = { target: Combatant; amount: number; key: number };

const ALL_ITEMS: VocabItem[] = UNITS.flatMap((u) => u.items);
const TONE_ITEMS = ALL_ITEMS.filter((i) => isSingleSyllable(i.pinyin) && toneOfSyllable(i.pinyin) !== null);

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion() {
  const item = ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)];
  const distractors = shuffle(ALL_ITEMS.filter((i) => i.english !== item.english)).slice(0, 3);
  return { item, options: shuffle([item.english, ...distractors.map((d) => d.english)]) };
}

export default function BattleScreen({
  playerCreature,
  wildCreature,
  track,
  onWin,
  onLose,
}: {
  playerCreature: BattleCreature;
  wildCreature: BattleCreature;
  track: Track;
  onWin: (caught: boolean) => void;
  onLose: () => void;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const styles = makeStyles(theme);

  const [playerHp, setPlayerHp] = useState(playerCreature.hp);
  const [wildHp, setWildHp] = useState(wildCreature.hp);
  const [phase, setPhase] = useState<Phase>('battling');
  const [question, setQuestion] = useState(() => buildQuestion());
  const [selected, setSelected] = useState<string | null>(null);
  const [log, setLog] = useState(`A wild ${wildCreature.name} appeared!`);
  const [specialStatus, setSpecialStatus] = useState<SpecialStatus>('idle');
  const [sparkleTrigger, setSparkleTrigger] = useState(0);
  const [hitFlash, setHitFlash] = useState<HitFlash | null>(null);
  const [damageFloat, setDamageFloat] = useState<DamageFloat | null>(null);
  const [flashSeq, setFlashSeq] = useState(0);

  const specialAvailable = track === 'mandarin' && isTonePracticeSupported();

  function hit(target: Combatant, amount: number) {
    const seq = flashSeq + 1;
    setFlashSeq(seq);
    setHitFlash({ target, key: seq });
    setDamageFloat({ target, amount, key: seq });
  }

  function nextTurn() {
    setSelected(null);
    setQuestion(buildQuestion());
  }

  function answer(option: string) {
    if (selected || phase !== 'battling') return;
    setSelected(option);
    const correct = option === question.item.english;

    setTimeout(() => {
      if (correct) {
        const dmg = playerAttackDamage(false);
        const newWildHp = Math.max(0, wildHp - dmg);
        setWildHp(newWildHp);
        setLog(`${playerCreature.name} hits for ${dmg}!`);
        setSparkleTrigger((t) => t + 1);
        hit('wild', dmg);
        if (newWildHp <= 0) {
          setPhase('won');
          return;
        }
      } else {
        const dmg = enemyAttackDamage(wildCreature.atk);
        const newPlayerHp = Math.max(0, playerHp - dmg);
        setPlayerHp(newPlayerHp);
        setLog(`Wrong! ${wildCreature.name} hits you for ${dmg}.`);
        hit('player', dmg);
        if (newPlayerHp <= 0) {
          setPhase('lost');
          return;
        }
      }
      nextTurn();
    }, 450);
  }

  async function specialAttack() {
    if (phase !== 'battling' || specialStatus !== 'idle') return;
    const toneItem = TONE_ITEMS[Math.floor(Math.random() * TONE_ITEMS.length)];
    const expectedTone = toneOfSyllable(toneItem.pinyin);
    setSpecialStatus('listening');
    try {
      const result = await recordAndAnalyzeTone(1500);
      const correct = !!result && !!expectedTone && result.tone === expectedTone;
      setSpecialStatus('idle');
      if (correct) {
        const dmg = playerAttackDamage(true);
        const newWildHp = Math.max(0, wildHp - dmg);
        setWildHp(newWildHp);
        setLog(`Special attack with ${toneItem.hanzi} hits for ${dmg}!`);
        setSparkleTrigger((t) => t + 1);
        hit('wild', dmg);
        if (newWildHp <= 0) {
          setPhase('won');
          return;
        }
      } else {
        const dmg = enemyAttackDamage(wildCreature.atk);
        const newPlayerHp = Math.max(0, playerHp - dmg);
        setPlayerHp(newPlayerHp);
        setLog(`Special attack missed the tone — ${wildCreature.name} hits back for ${dmg}.`);
        hit('player', dmg);
        if (newPlayerHp <= 0) {
          setPhase('lost');
          return;
        }
      }
      nextTurn();
    } catch {
      setSpecialStatus('error');
    }
  }

  function tryCatch() {
    if (rollCatch(0, wildCreature.maxHp)) {
      setPhase('caught');
    } else {
      setPhase('brokeFree');
    }
  }

  const playerPct = Math.round((playerHp / playerCreature.maxHp) * 100);
  const wildPct = Math.round((wildHp / wildCreature.maxHp) * 100);

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top + space.screenTopInset }]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.combatants}>
        <CombatantCard
          theme={theme}
          styles={styles}
          image={wildCreature.image}
          name={wildCreature.name}
          pct={wildPct}
          barColor={theme.danger}
          shake={hitFlash?.target === 'wild' ? hitFlash.key : 0}
          damage={damageFloat?.target === 'wild' ? damageFloat : null}
        />
        <Text style={styles.vs}>VS</Text>
        <CombatantCard
          theme={theme}
          styles={styles}
          image={playerCreature.image}
          name={playerCreature.name}
          pct={playerPct}
          barColor={theme.success}
          shake={hitFlash?.target === 'player' ? hitFlash.key : 0}
          damage={damageFloat?.target === 'player' ? damageFloat : null}
        />
      </View>

      <View style={styles.logCard}>
        <Text style={styles.logText}>{log}</Text>
      </View>

      {phase === 'battling' && (
        <View style={styles.battleArea}>
          <Text style={styles.prompt}>What does this mean?</Text>
          <Text style={styles.hanzi}>{question.item.hanzi}</Text>
          <Text style={styles.reading}>{track === 'mandarin' ? question.item.pinyin : question.item.jyutping}</Text>
          <View style={styles.options}>
            {question.options.map((option) => {
              const isCorrect = option === question.item.english;
              const showState = selected !== null;
              return (
                <AnimatedPressable
                  key={option}
                  style={[
                    styles.optionButton,
                    showState && isCorrect && styles.optionCorrect,
                    showState && selected === option && !isCorrect && styles.optionWrong,
                  ]}
                  onPress={() => answer(option)}
                >
                  <Text style={styles.optionLabel}>{option}</Text>
                </AnimatedPressable>
              );
            })}
          </View>

          {specialAvailable && (
            <AnimatedPressable style={styles.specialButton} onPress={specialAttack}>
              <Text style={styles.specialLabel}>
                {specialStatus === 'listening' ? 'LISTENING…' : '🎤 SPECIAL ATTACK (say the tone)'}
              </Text>
            </AnimatedPressable>
          )}
          {specialStatus === 'error' && (
            <Text style={styles.errorText}>Couldn't hear that clearly — try again.</Text>
          )}
          <SparkleBurst trigger={sparkleTrigger} theme={theme} />
        </View>
      )}

      {phase === 'won' && (
        <ResultCard theme={theme} styles={styles}>
          <Text style={styles.resultTitle}>You defeated {wildCreature.name}!</Text>
          <AnimatedPressable style={styles.primaryButton} onPress={tryCatch}>
            <Text style={styles.primaryLabel}>TRY TO CATCH ({Math.round(catchChance(0, wildCreature.maxHp) * 100)}%)</Text>
          </AnimatedPressable>
          <AnimatedPressable style={styles.secondaryButton} onPress={() => onWin(false)}>
            <Text style={styles.secondaryLabel}>Skip and continue</Text>
          </AnimatedPressable>
        </ResultCard>
      )}

      {phase === 'caught' && (
        <ResultCard theme={theme} styles={styles}>
          <Text style={styles.resultTitle}>Gotcha! {wildCreature.name} joined your team!</Text>
          <AnimatedPressable style={styles.primaryButton} onPress={() => onWin(true)}>
            <Text style={styles.primaryLabel}>CONTINUE</Text>
          </AnimatedPressable>
        </ResultCard>
      )}

      {phase === 'brokeFree' && (
        <ResultCard theme={theme} styles={styles}>
          <Text style={styles.resultTitle}>{wildCreature.name} broke free and ran off!</Text>
          <AnimatedPressable style={styles.primaryButton} onPress={() => onWin(false)}>
            <Text style={styles.primaryLabel}>CONTINUE</Text>
          </AnimatedPressable>
        </ResultCard>
      )}

      {phase === 'lost' && (
        <ResultCard theme={theme} styles={styles}>
          <Text style={styles.resultTitle}>{playerCreature.name} fainted — you retreat!</Text>
          <AnimatedPressable style={styles.primaryButton} onPress={onLose}>
            <Text style={styles.primaryLabel}>RETURN TO MAP</Text>
          </AnimatedPressable>
        </ResultCard>
      )}
    </ScrollView>
  );
}

function CombatantCard({
  theme,
  styles,
  image,
  name,
  pct,
  barColor,
  shake,
  damage,
}: {
  theme: Theme;
  styles: ReturnType<typeof makeStyles>;
  image: ImageSourcePropType;
  name: string;
  pct: number;
  barColor: string;
  shake: number;
  damage: DamageFloat | null;
}) {
  return (
    <View style={styles.combatant}>
      <MotiView
        key={shake}
        from={{ translateX: shake ? -8 : 0 }}
        animate={{ translateX: 0 }}
        transition={{ type: 'spring', damping: 6, mass: 0.5 }}
        style={styles.combatantInner}
      >
        <Image source={image} style={styles.creatureImage} resizeMode="contain" />
        {damage && (
          <MotiView
            key={damage.key}
            style={styles.damageFloat}
            from={{ opacity: 1, translateY: 0 }}
            animate={{ opacity: 0, translateY: -28 }}
            transition={{ type: 'timing', duration: 700 }}
          >
            <Text style={styles.damageText}>-{damage.amount}</Text>
          </MotiView>
        )}
      </MotiView>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.hpTrack}>
        <MotiView
          style={[styles.hpFill, { backgroundColor: barColor }]}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'timing', duration: 400 }}
        />
      </View>
    </View>
  );
}

function ResultCard({ theme, styles, children }: { theme: Theme; styles: ReturnType<typeof makeStyles>; children: React.ReactNode }) {
  return (
    <View style={styles.battleArea}>
      <MotiView
        from={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 11, mass: 0.9 }}
        style={styles.resultCard}
      >
        <OrnateCorners theme={theme} />
        {children}
      </MotiView>
    </View>
  );
}

function makeStyles(theme: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: space.screenPadding },
    contentContainer: { flexGrow: 1, paddingBottom: space.space16 },
    combatants: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.space16 },
    combatant: { flex: 1, alignItems: 'center', gap: space.space4 },
    combatantInner: { alignItems: 'center', justifyContent: 'center' },
    creatureImage: { width: 80, height: 80 },
    damageFloat: { position: 'absolute', top: -6, alignSelf: 'center' },
    damageText: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 16, fontWeight: '700' },
    name: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 12, fontWeight: '700' },
    vs: { color: theme.fgFaint, fontFamily: theme.monoFont, fontSize: 12, marginHorizontal: space.space8 },
    hpTrack: { width: '90%', height: 8, backgroundColor: theme.border, borderRadius: radius.chip, overflow: 'hidden' },
    hpFill: { height: 8, borderRadius: radius.chip },
    logCard: { backgroundColor: theme.bgAlt, borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.space12, marginBottom: space.space16 },
    logText: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12, textAlign: 'center' },
    battleArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.space16 },
    prompt: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 12 },
    hanzi: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 40 },
    reading: { color: theme.fgDim, fontFamily: theme.monoFont, fontSize: 13 },
    options: { width: '100%', gap: space.space10 },
    optionButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, padding: space.cardPadding, alignItems: 'center' },
    optionCorrect: { borderColor: theme.success },
    optionWrong: { borderColor: theme.danger },
    optionLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 14 },
    specialButton: { backgroundColor: theme.tertiary, borderRadius: radius.card, paddingVertical: space.space12, paddingHorizontal: space.space20, marginTop: space.space8 },
    specialLabel: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 12, fontWeight: '700' },
    errorText: { color: theme.danger, fontFamily: theme.monoFont, fontSize: 11 },
    resultCard: {
      position: 'relative',
      alignItems: 'center',
      gap: space.space16,
      backgroundColor: theme.bgAlt,
      borderWidth: border.hairline,
      borderColor: theme.border,
      borderRadius: radius.card,
      padding: space.space24,
    },
    resultTitle: { color: theme.fg, fontFamily: theme.displayFont, fontSize: 20, textAlign: 'center' },
    primaryButton: { backgroundColor: theme.primary, borderRadius: radius.card, paddingVertical: space.space14, paddingHorizontal: space.space24 },
    primaryLabel: { color: theme.bgAlt, fontFamily: theme.monoFont, fontSize: 13, fontWeight: '700' },
    secondaryButton: { borderWidth: border.hairline, borderColor: theme.border, borderRadius: radius.card, paddingVertical: space.space12, paddingHorizontal: space.space20 },
    secondaryLabel: { color: theme.fg, fontFamily: theme.monoFont, fontSize: 12 },
  });
}
