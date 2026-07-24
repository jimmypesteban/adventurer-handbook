// Simple, predictable curve: level N requires N*100 total XP to reach.
const XP_PER_LEVEL = 100;

export function levelFromXp(totalXp: number): number {
  return Math.floor(totalXp / XP_PER_LEVEL) + 1;
}

export function xpIntoCurrentLevel(totalXp: number): number {
  return totalXp % XP_PER_LEVEL;
}

export function xpForNextLevel(): number {
  return XP_PER_LEVEL;
}

export const REWARDS = {
  lessonComplete: { xp: 20, coins: 10 },
  matchGamePerfect: { xp: 15, coins: 8 },
  matchGamePartial: { xp: 8, coins: 4 },
  tonePracticeCorrect: { xp: 3, coins: 1 },
  storyComplete: { xp: 15, coins: 8 },
  battleWin: { xp: 18, coins: 12 },
  creatureCaught: { xp: 10, coins: 5 },
};

export function matchGameReward(score: number, total: number) {
  return score >= total ? REWARDS.matchGamePerfect : REWARDS.matchGamePartial;
}
