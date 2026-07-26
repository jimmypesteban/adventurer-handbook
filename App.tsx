import { ReactNode, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MotiView } from 'moti';
import { useFonts } from 'expo-font';

import { useTheme, useThemeMode } from './lib/theme';
import ThemeProvider from './lib/ThemeProvider';
import { Profile, Stats, Track, UnitProgress } from './lib/types';
import { getUnit } from './lib/vocabData';
import { getStory } from './lib/storyData';
import { Badge, BADGES, computeEarnedBadgeIds } from './lib/badges';
import { REWARDS, matchGameReward } from './lib/gamification';
import { getCreature, STARTER_CREATURE_ID } from './lib/creatures';
import { getNpc } from './lib/npcs';
import { isWalkable, tileAt } from './lib/worldMap';
import { BattleCreature, randomWildCreature, toBattleCreature } from './lib/battle';
import { getScenario } from './lib/scenarios';
import { ConversationMode } from './lib/conversation';
import {
  loadProfile,
  saveProfile,
  clearProfile,
  saveTrack,
  equipAccessory,
  loadStats,
  recordActivity,
  recordStoryCompletion,
  loadProgress,
  markLessonComplete,
  recordMatchScore,
  loadOwnedAccessories,
  purchaseAccessory,
  loadSeenBadgeIds,
  markBadgesSeen,
  loadWorldPosition,
  saveWorldPosition,
  loadCaughtCreatureIds,
  addCaughtCreature,
  loadActiveCreatureId,
  loadNpcRelationships,
  bumpNpcRelationship,
  Position,
} from './lib/storage';
import { border, radius, space } from './lib/tokens';
import AnimatedPressable from './components/AnimatedPressable';
import BookIntro from './components/BookIntro';
import OrnateCorners from './components/OrnateCorners';
import SparkleBurst from './components/SparkleBurst';
import OnboardingScreen from './screens/OnboardingScreen';
import BookmarksScreen, { BookmarkKey } from './screens/BookmarksScreen';
import HomeScreen from './screens/HomeScreen';
import UnitScreen from './screens/UnitScreen';
import LessonScreen from './screens/LessonScreen';
import MatchGameScreen from './screens/MatchGameScreen';
import GamesScreen from './screens/GamesScreen';
import ProfileScreen from './screens/ProfileScreen';
import TonePracticeScreen from './screens/TonePracticeScreen';
import StoriesScreen from './screens/StoriesScreen';
import StoryScreen from './screens/StoryScreen';
import ShopScreen from './screens/ShopScreen';
import WorldMapScreen from './screens/WorldMapScreen';
import NpcDialogueScreen from './screens/NpcDialogueScreen';
import BattleScreen from './screens/BattleScreen';
import TalkScreen from './screens/TalkScreen';
import ConversationScreen from './screens/ConversationScreen';
import TabBar, { TabKey } from './components/TabBar';

type Screen =
  | 'loading'
  | 'onboarding'
  | 'main'
  | 'unit'
  | 'lesson'
  | 'matchgame'
  | 'tonepractice'
  | 'story'
  | 'shop'
  | 'npc'
  | 'battle'
  | 'conversation'
  | 'games'
  | 'stories'
  | 'world'
  | 'talk';

const ENCOUNTER_CHANCE = 0.35;

function RootScreen() {
  const theme = useTheme();
  const [view, setView] = useState<Screen>('loading');
  const [tab, setTab] = useState<TabKey>('home');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [progress, setProgress] = useState<Record<string, UnitProgress>>({});
  const [ownedAccessories, setOwnedAccessories] = useState<string[]>([]);
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [celebrationBadge, setCelebrationBadge] = useState<Badge | null>(null);
  const [celebrationSparkle, setCelebrationSparkle] = useState(0);

  const [worldPosition, setWorldPosition] = useState<Position>({ x: 2, y: 4 });
  const [caughtCreatureIds, setCaughtCreatureIds] = useState<string[]>([]);
  const [activeCreatureId, setActiveCreatureId] = useState(STARTER_CREATURE_ID);
  const [npcRelationships, setNpcRelationships] = useState<Record<string, number>>({});
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [battleWild, setBattleWild] = useState<BattleCreature | null>(null);
  const [conversationMode, setConversationMode] = useState<ConversationMode>('free');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [cameFromGamesList, setCameFromGamesList] = useState(false);

  useEffect(() => {
    Promise.all([
      loadProfile(),
      loadStats(),
      loadProgress(),
      loadOwnedAccessories(),
      loadWorldPosition(),
      loadCaughtCreatureIds(),
      loadActiveCreatureId(),
      loadNpcRelationships(),
    ]).then(([p, s, prog, owned, pos, caught, activeCreature, relationships]) => {
      setProfile(p);
      setStats(s);
      setProgress(prog);
      setOwnedAccessories(owned);
      setWorldPosition(pos);
      setCaughtCreatureIds(caught);
      setActiveCreatureId(activeCreature);
      setNpcRelationships(relationships);
      setView(p ? 'main' : 'onboarding');
    });
  }, []);

  async function checkForNewBadges(updatedStats: Stats, updatedProgress: Record<string, UnitProgress>) {
    const earned = computeEarnedBadgeIds(updatedStats, updatedProgress);
    const seen = await loadSeenBadgeIds();
    const newOnes = earned.filter((id) => !seen.includes(id));
    await markBadgesSeen(earned);
    if (newOnes.length > 0) {
      const badge = BADGES.find((b) => b.id === newOnes[0]) ?? null;
      setCelebrationBadge(badge);
      setCelebrationSparkle((t) => t + 1);
    }
  }

  async function handleOnboardingComplete(newProfile: Profile) {
    await saveProfile(newProfile);
    setProfile(newProfile);
    setTab('home');
    setView('main');
  }

  async function handleChangeTrack(track: Track) {
    if (!profile) return;
    await saveTrack(track);
    setProfile({ ...profile, track });
  }

  async function handleRetakeOnboarding() {
    await clearProfile();
    setProfile(null);
    setView('onboarding');
  }

  function openUnit(unitId: string) {
    setActiveUnitId(unitId);
    setView('unit');
  }

  function playUnitGame(unitId: string) {
    setActiveUnitId(unitId);
    setCameFromGamesList(true);
    setView('matchgame');
  }

  function startLesson() {
    setView('lesson');
  }

  function startGame() {
    setCameFromGamesList(false);
    setView('matchgame');
  }

  function startTonePractice() {
    setView('tonepractice');
  }

  function openStory(storyId: string) {
    setActiveStoryId(storyId);
    setView('story');
  }

  async function handleLessonComplete(correct: number, total: number) {
    if (!activeUnitId) return;
    const updatedStats = await recordActivity(correct, total, REWARDS.lessonComplete);
    const updatedProgress = await markLessonComplete(activeUnitId);
    setStats(updatedStats);
    setProgress(updatedProgress);
    await checkForNewBadges(updatedStats, updatedProgress);
    setView('unit');
  }

  async function handleGameFinish(score: number, total: number) {
    if (!activeUnitId) return;
    const updatedStats = await recordActivity(score, total, matchGameReward(score, total));
    const updatedProgress = await recordMatchScore(activeUnitId, score);
    setStats(updatedStats);
    setProgress(updatedProgress);
    await checkForNewBadges(updatedStats, updatedProgress);
    setView(cameFromGamesList ? 'games' : 'unit');
  }

  async function handleCorrectTone() {
    const updatedStats = await recordActivity(1, 1, REWARDS.tonePracticeCorrect);
    setStats(updatedStats);
    await checkForNewBadges(updatedStats, progress);
  }

  async function handleStoryComplete() {
    const updatedStats = await recordStoryCompletion(REWARDS.storyComplete);
    setStats(updatedStats);
    await checkForNewBadges(updatedStats, progress);
  }

  async function handlePurchase(accessoryId: string, cost: number) {
    const result = await purchaseAccessory(accessoryId, cost);
    if (!result) return;
    setStats(result.stats);
    setOwnedAccessories(result.owned);
  }

  async function handleEquip(accessoryId: string | null) {
    if (!profile) return;
    await equipAccessory(accessoryId);
    setProfile({ ...profile, equippedAccessory: accessoryId });
  }

  async function handleMove(dx: number, dy: number) {
    const target = { x: worldPosition.x + dx, y: worldPosition.y + dy };
    const tile = tileAt(target.x, target.y);
    if (!tile) return;

    if (tile === 'npc') {
      const npc = getNpc(getNpcIdAt(target.x, target.y));
      if (npc) {
        setActiveNpcId(npc.id);
        setView('npc');
      }
      return;
    }

    if (!isWalkable(target.x, target.y)) return;

    setWorldPosition(target);
    await saveWorldPosition(target);

    if (tile === 'grass' && Math.random() < ENCOUNTER_CHANCE) {
      const wild = randomWildCreature(caughtCreatureIds);
      setBattleWild(toBattleCreature(wild));
      setView('battle');
    }
  }

  function getNpcIdAt(x: number, y: number): string {
    const npc = [getNpc('elder'), getNpc('kid'), getNpc('merchant')].find((n) => n?.x === x && n?.y === y);
    return npc?.id ?? '';
  }

  async function handleAskDirections() {
    if (!activeNpcId) return;
    const updated = await bumpNpcRelationship(activeNpcId);
    setNpcRelationships(updated);
  }

  async function handleChatWithNpc() {
    if (!activeNpcId) return;
    const updated = await bumpNpcRelationship(activeNpcId);
    setNpcRelationships(updated);
  }

  async function handleClaimGift() {
    const npc = activeNpcId ? getNpc(activeNpcId) : undefined;
    if (!npc?.giftCreatureId) return;
    const updatedCaught = await addCaughtCreature(npc.giftCreatureId);
    setCaughtCreatureIds(updatedCaught);
    const updatedStats = await recordActivity(1, 1, REWARDS.creatureCaught);
    setStats(updatedStats);
    await checkForNewBadges(updatedStats, progress);
  }

  async function handleBattleWin(caught: boolean) {
    if (!stats) return;
    let updatedStats = await recordActivity(1, 1, REWARDS.battleWin);
    if (caught && battleWild) {
      const updatedCaught = await addCaughtCreature(battleWild.id);
      setCaughtCreatureIds(updatedCaught);
      updatedStats = await recordActivity(1, 1, REWARDS.creatureCaught);
    }
    setStats(updatedStats);
    await checkForNewBadges(updatedStats, progress);
    setBattleWild(null);
    setView('world');
  }

  function handleBattleLose() {
    setBattleWild(null);
    setView('world');
  }

  function startFreeChat() {
    setConversationMode('free');
    setActiveScenarioId(null);
    setView('conversation');
  }

  function startScenarioChat(scenarioId: string) {
    setConversationMode('scenario');
    setActiveScenarioId(scenarioId);
    setView('conversation');
  }

  function handleBookmarkSelect(key: BookmarkKey) {
    if (key === 'lessons') {
      setTab('home');
      return;
    }
    setView(key);
  }

  if (view === 'loading' || !stats) {
    return <View style={[styles.container, { backgroundColor: theme.bg }]} />;
  }

  if (view === 'onboarding') {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  if (!profile) {
    return <View style={[styles.container, { backgroundColor: theme.bg }]} />;
  }

  const activeUnit = activeUnitId ? getUnit(activeUnitId) : undefined;
  const activeStory = activeStoryId ? getStory(activeStoryId) : undefined;
  const activeNpc = activeNpcId ? getNpc(activeNpcId) : undefined;
  const activeCreature = getCreature(activeCreatureId) ?? getCreature(STARTER_CREATURE_ID)!;
  const activeScenario = activeScenarioId ? getScenario(activeScenarioId) : undefined;

  let content: ReactNode;

  if (view === 'unit' && activeUnit) {
    content = (
      <UnitScreen
        unit={activeUnit}
        progress={progress[activeUnit.id]}
        track={profile.track}
        onBack={() => setView('main')}
        onStartLesson={startLesson}
        onStartGame={startGame}
        onStartTonePractice={startTonePractice}
      />
    );
  } else if (view === 'tonepractice' && activeUnit) {
    content = <TonePracticeScreen unit={activeUnit} onBack={() => setView('unit')} onCorrectTone={handleCorrectTone} />;
  } else if (view === 'lesson' && activeUnit) {
    content = (
      <LessonScreen
        unit={activeUnit}
        track={profile.track}
        onBack={() => setView('unit')}
        onComplete={handleLessonComplete}
      />
    );
  } else if (view === 'matchgame' && activeUnit) {
    content = (
      <MatchGameScreen
        unit={activeUnit}
        track={profile.track}
        bestScore={progress[activeUnit.id]?.bestMatchScore ?? null}
        onBack={() => setView(cameFromGamesList ? 'games' : 'unit')}
        onFinish={handleGameFinish}
      />
    );
  } else if (view === 'story' && activeStory) {
    content = (
      <StoryScreen
        story={activeStory}
        track={profile.track}
        onBack={() => setView('stories')}
        onComplete={handleStoryComplete}
      />
    );
  } else if (view === 'games') {
    content = <GamesScreen progress={progress} onPlayUnit={playUnitGame} onBack={() => setView('main')} />;
  } else if (view === 'stories') {
    content = <StoriesScreen onSelectStory={openStory} onBack={() => setView('main')} />;
  } else if (view === 'world') {
    content = (
      <WorldMapScreen
        position={worldPosition}
        activeCreature={activeCreature}
        caughtCount={caughtCreatureIds.length}
        onMove={handleMove}
        onBack={() => setView('main')}
      />
    );
  } else if (view === 'talk') {
    content = (
      <TalkScreen
        onStartFreeChat={startFreeChat}
        onStartScenario={startScenarioChat}
        onBack={() => setView('main')}
      />
    );
  } else if (view === 'shop') {
    content = (
      <ShopScreen
        profile={profile}
        stats={stats}
        ownedAccessories={ownedAccessories}
        onBack={() => setView('main')}
        onPurchase={handlePurchase}
        onEquip={handleEquip}
      />
    );
  } else if (view === 'npc' && activeNpc) {
    content = (
      <NpcDialogueScreen
        npc={activeNpc}
        relationship={npcRelationships[activeNpc.id] ?? 0}
        giftClaimed={!!activeNpc.giftCreatureId && caughtCreatureIds.includes(activeNpc.giftCreatureId)}
        onAskDirections={handleAskDirections}
        onChat={handleChatWithNpc}
        onClaimGift={handleClaimGift}
        onLeave={() => setView('world')}
      />
    );
  } else if (view === 'battle' && battleWild) {
    content = (
      <BattleScreen
        playerCreature={toBattleCreature(activeCreature)}
        wildCreature={battleWild}
        track={profile.track}
        onWin={handleBattleWin}
        onLose={handleBattleLose}
      />
    );
  } else if (view === 'conversation') {
    content = (
      <ConversationScreen
        track={profile.track}
        mode={conversationMode}
        scenario={activeScenario}
        onBack={() => setView('talk')}
      />
    );
  } else {
    content = (
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <MotiView
          key={tab}
          style={styles.content}
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 220 }}
        >
          {tab === 'home' && (
            <HomeScreen profile={profile} stats={stats} progress={progress} onSelectUnit={openUnit} />
          )}
          {tab === 'bookmarks' && <BookmarksScreen onSelect={handleBookmarkSelect} />}
          {tab === 'profile' && (
            <ProfileScreen
              profile={profile}
              stats={stats}
              progress={progress}
              onChangeTrack={handleChangeTrack}
              onRetakeOnboarding={handleRetakeOnboarding}
              onOpenShop={() => setView('shop')}
            />
          )}
        </MotiView>
        <TabBar active={tab} onChange={setTab} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MotiView
        key={view}
        style={styles.container}
        from={{ opacity: 0, translateX: view === 'main' ? -18 : 18 }}
        animate={{ opacity: 1, translateX: 0 }}
        transition={{ type: 'timing', duration: 240 }}
      >
        {content}
      </MotiView>
      {celebrationBadge && (
        <MotiView
          style={styles.celebrationOverlay}
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 200 }}
        >
          <MotiView
            from={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 11, mass: 0.9 }}
            style={[styles.celebrationCard, { backgroundColor: theme.bgAlt, borderColor: theme.border }]}
          >
            <OrnateCorners theme={theme} />
            <SparkleBurst trigger={celebrationSparkle} theme={theme} />
            <Text style={styles.celebrationEmoji}>{celebrationBadge.emoji}</Text>
            <Text style={[styles.celebrationTitle, { color: theme.fg, fontFamily: theme.displayFont }]}>Badge unlocked!</Text>
            <Text style={[styles.celebrationName, { color: theme.primary, fontFamily: theme.monoFont }]}>{celebrationBadge.title}</Text>
            <Text style={[styles.celebrationDescription, { color: theme.fgDim, fontFamily: theme.monoFont }]}>
              {celebrationBadge.description}
            </Text>
            <AnimatedPressable style={[styles.celebrationButton, { backgroundColor: theme.primary }]} onPress={() => setCelebrationBadge(null)}>
              <Text style={[styles.celebrationButtonLabel, { color: theme.bgAlt, fontFamily: theme.monoFont }]}>NICE!</Text>
            </AnimatedPressable>
          </MotiView>
        </MotiView>
      )}
    </View>
  );
}

function AppStatusBar() {
  const { mode } = useThemeMode();
  return <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    HYWenHei_85W_Heavy: require('./assets/font/HYWenHei-85W-1.ttf'),
    HYWenHei_55W_Book: require('./assets/font/HYWenHei-55W-4.ttf'),
  });
  const [showIntro, setShowIntro] = useState(true);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: '#14132a' }} />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppStatusBar />
        <RootScreen />
        {showIntro && <BookIntro onFinish={() => setShowIntro(false)} />}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  celebrationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.screenPadding,
  },
  celebrationCard: {
    borderWidth: border.hairline,
    borderRadius: radius.card,
    padding: space.space32,
    alignItems: 'center',
    maxWidth: 320,
    width: '100%',
  },
  celebrationEmoji: { fontSize: 56, marginBottom: space.space12 },
  celebrationTitle: { fontSize: 22, marginBottom: space.space8 },
  celebrationName: { fontSize: 15, fontWeight: '700', marginBottom: space.space6 },
  celebrationDescription: { fontSize: 12, textAlign: 'center', marginBottom: space.space20 },
  celebrationButton: { borderRadius: radius.card, paddingVertical: space.space12, paddingHorizontal: space.space32 },
  celebrationButtonLabel: { fontSize: 13, letterSpacing: 1, fontWeight: '700' },
});
