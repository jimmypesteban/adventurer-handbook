import { ImageSourcePropType } from 'react-native';

export type Creature = {
  id: string;
  name: string;
  emoji: string;
  image: ImageSourcePropType;
  maxHp: number;
  atk: number;
};

export const CREATURES: Creature[] = [
  { id: 'sprout-lion', name: 'Sprout Lion', emoji: '🦁', image: require('../assets/creatures/sprout-lion.png'), maxHp: 26, atk: 6 },
  { id: 'ember-pup', name: 'Ember Pup', emoji: '🐕', image: require('../assets/creatures/ember-pup.png'), maxHp: 22, atk: 7 },
  { id: 'aqua-turtle', name: 'Aqua Turtle', emoji: '🐢', image: require('../assets/creatures/aqua-turtle.png'), maxHp: 30, atk: 4 },
  { id: 'shrine-fox', name: 'Shrine Fox', emoji: '🦊', image: require('../assets/creatures/shrine-fox.png'), maxHp: 24, atk: 7 },
  { id: 'sky-owl', name: 'Sky Owl', emoji: '🦉', image: require('../assets/creatures/sky-owl.png'), maxHp: 20, atk: 8 },
  { id: 'merchant-cat', name: 'Merchant Cat', emoji: '🐱', image: require('../assets/creatures/merchant-cat.png'), maxHp: 23, atk: 6 },
  { id: 'stone-boar', name: 'Stone Boar', emoji: '🐗', image: require('../assets/creatures/stone-boar.png'), maxHp: 32, atk: 5 },
  { id: 'moon-rabbit', name: 'Moon Rabbit', emoji: '🐰', image: require('../assets/creatures/moon-rabbit.png'), maxHp: 21, atk: 7 },
  { id: 'thunder-bird', name: 'Thunder Bird', emoji: '🐦', image: require('../assets/creatures/thunder-bird.png'), maxHp: 20, atk: 9 },
  { id: 'jade-snake', name: 'Jade Snake', emoji: '🐍', image: require('../assets/creatures/jade-snake.png'), maxHp: 22, atk: 8 },
  { id: 'coral-crab', name: 'Coral Crab', emoji: '🦀', image: require('../assets/creatures/coral-crab.png'), maxHp: 28, atk: 5 },
  { id: 'wild-panda', name: 'Wild Panda', emoji: '🐼', image: require('../assets/creatures/wild-panda.png'), maxHp: 27, atk: 6 },
];

export const STARTER_CREATURE_ID = 'sprout-lion';

export function getCreature(id: string): Creature | undefined {
  return CREATURES.find((c) => c.id === id);
}
