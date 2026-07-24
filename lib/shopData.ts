export type Accessory = {
  id: string;
  name: string;
  cost: number;
  emoji: string;
};

export const ACCESSORIES: Accessory[] = [
  { id: 'party-hat', name: 'Party Hat', cost: 15, emoji: '🎉' },
  { id: 'bowtie', name: 'Bow Tie', cost: 20, emoji: '🎀' },
  { id: 'sunglasses', name: 'Sunglasses', cost: 25, emoji: '😎' },
  { id: 'crown', name: 'Crown', cost: 30, emoji: '👑' },
  { id: 'wizard-hat', name: 'Wizard Hat', cost: 40, emoji: '🧙' },
];

export function getAccessory(id: string | null): Accessory | undefined {
  return ACCESSORIES.find((a) => a.id === id);
}
