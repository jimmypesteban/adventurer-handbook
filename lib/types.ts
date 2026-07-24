export type Track = 'mandarin' | 'cantonese';

export type VocabItem = {
  id: string;
  hanzi: string;
  pinyin: string;
  jyutping: string;
  english: string;
  exampleHanzi?: string;
  examplePinyin?: string;
  exampleJyutping?: string;
  exampleEnglish?: string;
};

export type Unit = {
  id: string;
  title: string;
  description: string;
  items: VocabItem[];
};

export type Profile = {
  track: Track;
  createdAt: string;
  equippedAccessory: string | null;
};

export type UnitProgress = {
  unitId: string;
  lessonComplete: boolean;
  bestMatchScore: number | null;
  masteredItemIds: string[];
};

export type Stats = {
  streak: number;
  bestStreak: number;
  lastPlayedDate: string | null;
  totalReviews: number;
  totalCorrect: number;
  totalXp: number;
  coins: number;
  storiesCompleted: number;
};

export type ReviewCard = {
  itemId: string;
  unitId: string;
  dueDate: string;
  intervalDays: number;
  easeFactor: number;
};
