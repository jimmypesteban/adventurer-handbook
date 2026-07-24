import AsyncStorage from '@react-native-async-storage/async-storage';
import { Profile, Stats, Track, UnitProgress } from './types';
import { STARTER_CREATURE_ID } from './creatures';
import { START_POSITION } from './worldMap';

const PROFILE_KEY = 'language-pocket:profile';
const STATS_KEY = 'language-pocket:stats';
const PROGRESS_KEY = 'language-pocket:progress';
const ACCESSORIES_KEY = 'language-pocket:ownedAccessories';
const SEEN_BADGES_KEY = 'language-pocket:seenBadges';
const WORLD_POSITION_KEY = 'language-pocket:worldPosition';
const CAUGHT_CREATURES_KEY = 'language-pocket:caughtCreatures';
const ACTIVE_CREATURE_KEY = 'language-pocket:activeCreature';
const NPC_RELATIONSHIPS_KEY = 'language-pocket:npcRelationships';

export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveProfile(profile: Profile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function clearProfile(): Promise<void> {
  await AsyncStorage.removeItem(PROFILE_KEY);
}

export async function saveTrack(track: Track): Promise<void> {
  const profile = await loadProfile();
  if (profile) await saveProfile({ ...profile, track });
}

export async function equipAccessory(accessoryId: string | null): Promise<void> {
  const profile = await loadProfile();
  if (profile) await saveProfile({ ...profile, equippedAccessory: accessoryId });
}

const DEFAULT_STATS: Stats = {
  streak: 0,
  bestStreak: 0,
  lastPlayedDate: null,
  totalReviews: 0,
  totalCorrect: 0,
  totalXp: 0,
  coins: 0,
  storiesCompleted: 0,
};

export async function loadStats(): Promise<Stats> {
  const raw = await AsyncStorage.getItem(STATS_KEY);
  return raw ? { ...DEFAULT_STATS, ...JSON.parse(raw) } : DEFAULT_STATS;
}

export async function saveStats(stats: Stats): Promise<void> {
  await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function nextStreak(stats: Stats, today: string): number {
  if (stats.lastPlayedDate === today) return stats.streak;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return stats.lastPlayedDate === yesterday ? stats.streak + 1 : 1;
}

export type Reward = { xp: number; coins: number };

export async function recordActivity(correct: number, total: number, reward?: Reward): Promise<Stats> {
  const stats = await loadStats();
  const today = todayKey();
  const streak = nextStreak(stats, today);
  const updated: Stats = {
    ...stats,
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    lastPlayedDate: today,
    totalReviews: stats.totalReviews + total,
    totalCorrect: stats.totalCorrect + correct,
    totalXp: stats.totalXp + (reward?.xp ?? 0),
    coins: stats.coins + (reward?.coins ?? 0),
  };
  await saveStats(updated);
  return updated;
}

export async function recordStoryCompletion(reward: Reward): Promise<Stats> {
  const stats = await loadStats();
  const today = todayKey();
  const streak = nextStreak(stats, today);
  const updated: Stats = {
    ...stats,
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    lastPlayedDate: today,
    totalXp: stats.totalXp + reward.xp,
    coins: stats.coins + reward.coins,
    storiesCompleted: stats.storiesCompleted + 1,
  };
  await saveStats(updated);
  return updated;
}

export async function loadProgress(): Promise<Record<string, UnitProgress>> {
  const raw = await AsyncStorage.getItem(PROGRESS_KEY);
  return raw ? JSON.parse(raw) : {};
}

async function saveProgressMap(map: Record<string, UnitProgress>): Promise<void> {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
}

function emptyProgress(unitId: string): UnitProgress {
  return { unitId, lessonComplete: false, bestMatchScore: null, masteredItemIds: [] };
}

export async function markLessonComplete(unitId: string): Promise<Record<string, UnitProgress>> {
  const map = await loadProgress();
  const existing = map[unitId] ?? emptyProgress(unitId);
  map[unitId] = { ...existing, lessonComplete: true };
  await saveProgressMap(map);
  return map;
}

export async function recordMatchScore(
  unitId: string,
  score: number
): Promise<Record<string, UnitProgress>> {
  const map = await loadProgress();
  const existing = map[unitId] ?? emptyProgress(unitId);
  const bestMatchScore = existing.bestMatchScore === null ? score : Math.max(existing.bestMatchScore, score);
  map[unitId] = { ...existing, bestMatchScore };
  await saveProgressMap(map);
  return map;
}

export async function loadOwnedAccessories(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(ACCESSORIES_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function saveOwnedAccessories(ids: string[]): Promise<void> {
  await AsyncStorage.setItem(ACCESSORIES_KEY, JSON.stringify(ids));
}

/** Returns updated {stats, owned} on success, or null if coins are insufficient. */
export async function purchaseAccessory(
  accessoryId: string,
  cost: number
): Promise<{ stats: Stats; owned: string[] } | null> {
  const stats = await loadStats();
  if (stats.coins < cost) return null;
  const owned = await loadOwnedAccessories();
  if (owned.includes(accessoryId)) return { stats, owned };
  const updatedStats = { ...stats, coins: stats.coins - cost };
  const updatedOwned = [...owned, accessoryId];
  await saveStats(updatedStats);
  await saveOwnedAccessories(updatedOwned);
  return { stats: updatedStats, owned: updatedOwned };
}

export async function loadSeenBadgeIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(SEEN_BADGES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function markBadgesSeen(ids: string[]): Promise<string[]> {
  const seen = await loadSeenBadgeIds();
  const merged = Array.from(new Set([...seen, ...ids]));
  await AsyncStorage.setItem(SEEN_BADGES_KEY, JSON.stringify(merged));
  return merged;
}

export type Position = { x: number; y: number };

export async function loadWorldPosition(): Promise<Position> {
  const raw = await AsyncStorage.getItem(WORLD_POSITION_KEY);
  return raw ? JSON.parse(raw) : START_POSITION;
}

export async function saveWorldPosition(position: Position): Promise<void> {
  await AsyncStorage.setItem(WORLD_POSITION_KEY, JSON.stringify(position));
}

export async function loadCaughtCreatureIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(CAUGHT_CREATURES_KEY);
  if (raw) return JSON.parse(raw);
  await AsyncStorage.setItem(CAUGHT_CREATURES_KEY, JSON.stringify([STARTER_CREATURE_ID]));
  return [STARTER_CREATURE_ID];
}

export async function addCaughtCreature(creatureId: string): Promise<string[]> {
  const caught = await loadCaughtCreatureIds();
  if (caught.includes(creatureId)) return caught;
  const updated = [...caught, creatureId];
  await AsyncStorage.setItem(CAUGHT_CREATURES_KEY, JSON.stringify(updated));
  return updated;
}

export async function loadActiveCreatureId(): Promise<string> {
  const raw = await AsyncStorage.getItem(ACTIVE_CREATURE_KEY);
  return raw ?? STARTER_CREATURE_ID;
}

export async function saveActiveCreatureId(creatureId: string): Promise<void> {
  await AsyncStorage.setItem(ACTIVE_CREATURE_KEY, creatureId);
}

export async function loadNpcRelationships(): Promise<Record<string, number>> {
  const raw = await AsyncStorage.getItem(NPC_RELATIONSHIPS_KEY);
  return raw ? JSON.parse(raw) : {};
}

export async function bumpNpcRelationship(npcId: string): Promise<Record<string, number>> {
  const relationships = await loadNpcRelationships();
  const updated = { ...relationships, [npcId]: (relationships[npcId] ?? 0) + 1 };
  await AsyncStorage.setItem(NPC_RELATIONSHIPS_KEY, JSON.stringify(updated));
  return updated;
}
