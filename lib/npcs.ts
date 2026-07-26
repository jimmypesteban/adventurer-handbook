import { ImageSourcePropType } from 'react-native';

export type Npc = {
  id: string;
  name: string;
  emoji: string;
  image: ImageSourcePropType;
  x: number;
  y: number;
  directionsLine: string;
  chatLines: string[];
  giftAtRelationship?: number;
  giftCreatureId?: string;
};

export const NPCS: Npc[] = [
  {
    id: 'elder',
    name: 'Village Elder',
    emoji: '🧙',
    image: require('../assets/npcs/elder.png'),
    x: 2,
    y: 0,
    directionsLine: 'Head south through the grass to find wild creatures, or east to visit the merchant.',
    chatLines: [
      "I've lived in this village for sixty years.",
      'The grass fields hold many creatures — be careful out there!',
      'You remind me of myself when I was young and curious.',
    ],
    giftAtRelationship: 5,
    giftCreatureId: 'shrine-fox',
  },
  {
    id: 'kid',
    name: 'Curious Kid',
    emoji: '🧒',
    image: require('../assets/npcs/kid.png'),
    x: 0,
    y: 3,
    directionsLine: 'The merchant is east of here, past all that grass!',
    chatLines: [
      'Wanna be friends?',
      'I saw a creature in the tall grass yesterday!',
      'Do you like exploring too?',
    ],
  },
  {
    id: 'merchant',
    name: 'Traveling Merchant',
    emoji: '🧑‍🌾',
    image: require('../assets/npcs/merchant.png'),
    x: 5,
    y: 3,
    directionsLine: 'The village elder lives up north, past the grass fields.',
    chatLines: [
      "Business has been slow lately, but I'm not complaining.",
      "I've traveled all over trading creatures with other tamers.",
      'Come back later — I might have something special for a friend.',
    ],
    giftAtRelationship: 5,
    giftCreatureId: 'merchant-cat',
  },
];

export function getNpc(id: string): Npc | undefined {
  return NPCS.find((n) => n.id === id);
}
