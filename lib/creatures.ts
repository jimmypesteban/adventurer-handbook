export type Creature = {
  id: string;
  name: string;
  emoji: string;
  maxHp: number;
  atk: number;
};

export const CREATURES: Creature[] = [
  { id: 'sprout-lion', name: 'Sprout Lion', emoji: '🦁', maxHp: 26, atk: 6 },
  { id: 'ember-pup', name: 'Ember Pup', emoji: '🐕', maxHp: 22, atk: 7 },
  { id: 'aqua-turtle', name: 'Aqua Turtle', emoji: '🐢', maxHp: 30, atk: 4 },
  { id: 'shrine-fox', name: 'Shrine Fox', emoji: '🦊', maxHp: 24, atk: 7 },
  { id: 'sky-owl', name: 'Sky Owl', emoji: '🦉', maxHp: 20, atk: 8 },
  { id: 'merchant-cat', name: 'Merchant Cat', emoji: '🐱', maxHp: 23, atk: 6 },
  { id: 'stone-boar', name: 'Stone Boar', emoji: '🐗', maxHp: 32, atk: 5 },
  { id: 'moon-rabbit', name: 'Moon Rabbit', emoji: '🐰', maxHp: 21, atk: 7 },
  { id: 'thunder-bird', name: 'Thunder Bird', emoji: '🐦', maxHp: 20, atk: 9 },
  { id: 'jade-snake', name: 'Jade Snake', emoji: '🐍', maxHp: 22, atk: 8 },
  { id: 'coral-crab', name: 'Coral Crab', emoji: '🦀', maxHp: 28, atk: 5 },
  { id: 'wild-panda', name: 'Wild Panda', emoji: '🐼', maxHp: 27, atk: 6 },
];

export const STARTER_CREATURE_ID = 'sprout-lion';

export function getCreature(id: string): Creature | undefined {
  return CREATURES.find((c) => c.id === id);
}
