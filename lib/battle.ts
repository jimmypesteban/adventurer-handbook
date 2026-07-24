import { CREATURES, Creature } from './creatures';

export type BattleCreature = Creature & { hp: number };

export function toBattleCreature(creature: Creature): BattleCreature {
  return { ...creature, hp: creature.maxHp };
}

export function randomWildCreature(excludeIds: string[] = []): Creature {
  const pool = CREATURES.filter((c) => !excludeIds.includes(c.id));
  const usable = pool.length > 0 ? pool : CREATURES;
  return usable[Math.floor(Math.random() * usable.length)];
}

export function playerAttackDamage(special: boolean): number {
  const base = special ? 14 : 7;
  const jitter = Math.floor(Math.random() * 5);
  return base + jitter;
}

export function enemyAttackDamage(enemyAtk: number): number {
  const jitter = Math.floor(Math.random() * 4);
  return enemyAtk + jitter;
}

/** Lower remaining HP -> higher catch chance. Always at least a 10% chance, caps at 90%. */
export function catchChance(hp: number, maxHp: number): number {
  const missingRatio = 1 - hp / maxHp;
  return Math.min(0.9, Math.max(0.1, missingRatio * 0.8 + 0.1));
}

export function rollCatch(hp: number, maxHp: number): boolean {
  return Math.random() < catchChance(hp, maxHp);
}
