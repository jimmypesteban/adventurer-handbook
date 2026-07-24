import { levelFromXp } from './gamification';
import { Stats, UnitProgress } from './types';
import { STORIES } from './storyData';
import { UNITS } from './vocabData';

export type Badge = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  check: (stats: Stats, progress: Record<string, UnitProgress>) => boolean;
};

export const BADGES: Badge[] = [
  {
    id: 'first-lesson',
    title: 'First Steps',
    description: 'Complete your first lesson',
    emoji: '🌱',
    check: (_stats, progress) => Object.values(progress).some((p) => p.lessonComplete),
  },
  {
    id: 'lesson-master',
    title: 'Lesson Master',
    description: 'Complete every unit\'s lesson',
    emoji: '🎓',
    check: (_stats, progress) => UNITS.every((u) => progress[u.id]?.lessonComplete),
  },
  {
    id: 'perfect-match',
    title: 'Perfect Match',
    description: 'Get a perfect score in the match game',
    emoji: '🎯',
    check: (_stats, progress) =>
      UNITS.some((u) => (progress[u.id]?.bestMatchScore ?? -1) >= u.items.length),
  },
  {
    id: 'streak-3',
    title: '3-Day Streak',
    description: 'Practice 3 days in a row',
    emoji: '🔥',
    check: (stats) => stats.bestStreak >= 3,
  },
  {
    id: 'streak-7',
    title: 'Week Warrior',
    description: 'Practice 7 days in a row',
    emoji: '⚡',
    check: (stats) => stats.bestStreak >= 7,
  },
  {
    id: 'level-5',
    title: 'Level 5',
    description: 'Reach level 5',
    emoji: '⭐',
    check: (stats) => levelFromXp(stats.totalXp) >= 5,
  },
  {
    id: 'level-10',
    title: 'Level 10',
    description: 'Reach level 10',
    emoji: '🌟',
    check: (stats) => levelFromXp(stats.totalXp) >= 10,
  },
  {
    id: 'century-reviews',
    title: 'Century Club',
    description: 'Answer 100 questions',
    emoji: '💯',
    check: (stats) => stats.totalReviews >= 100,
  },
  {
    id: 'first-story',
    title: 'Bookworm',
    description: 'Finish your first story',
    emoji: '📖',
    check: (stats) => stats.storiesCompleted >= 1,
  },
  {
    id: 'story-master',
    title: 'Storyteller',
    description: 'Finish every story',
    emoji: '📚',
    check: (stats) => stats.storiesCompleted >= STORIES.length,
  },
];

export function computeEarnedBadgeIds(stats: Stats, progress: Record<string, UnitProgress>): string[] {
  return BADGES.filter((b) => b.check(stats, progress)).map((b) => b.id);
}
