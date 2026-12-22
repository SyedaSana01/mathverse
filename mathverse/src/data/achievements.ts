import type { AchievementDef, CourseCategory } from '../types';

export const COURSE_CATEGORIES: CourseCategory[] = [
  'Number Theory',
  'Algebra',
  'Geometry',
  'Combinatorics',
  'Graph Theory',
  'Mathematical Logic',
  'Abstract Algebra',
  'Real Analysis',
  'Linear Algebra',
  'Advanced Mathematical Investigations',
];

export const AVATAR_OPTIONS = [
  { id: 'euler', label: 'Euler', symbol: 'e', tone: 'lavender', tagline: 'Patterns & series' },
  { id: 'noether', label: 'Noether', symbol: '∑', tone: 'coral', tagline: 'Symmetry & structure' },
  { id: 'ramanujan', label: 'Ramanujan', symbol: 'π', tone: 'sage', tagline: 'Intuition & numbers' },
  { id: 'euclid', label: 'Euclid', symbol: '△', tone: 'midnight', tagline: 'Proofs & geometry' },
  { id: 'hypatia', label: 'Hypatia', symbol: '◎', tone: 'amber', tagline: 'Curves & discovery' },
  { id: 'erdos', label: 'Erdős', symbol: 'G', tone: 'lavender', tagline: 'Graphs & counting' },
] as const;

export const LEVELS = [
  { level: 1, title: 'Curious Observer', minXp: 0, maxXp: 200 },
  { level: 2, title: 'Pattern Seeker', minXp: 200, maxXp: 500 },
  { level: 3, title: 'Algebra Adventurer', minXp: 500, maxXp: 900 },
  { level: 4, title: 'Theorem Builder', minXp: 900, maxXp: 1450 },
  { level: 5, title: 'Proof Apprentice', minXp: 1450, maxXp: 2150 },
  { level: 6, title: 'Combinatorialist', minXp: 2150, maxXp: 3000 },
  { level: 7, title: 'Olympiad Fellow', minXp: 3000, maxXp: 4000 },
  { level: 8, title: 'Grand Explorer', minXp: 4000, maxXp: 5500 },
];

export function computeLevel(xp: number) {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.minXp) current = lvl;
  }
  const span = Math.max(current.maxXp - current.minXp, 1);
  const progress = Math.min(100, Math.round(((xp - current.minXp) / span) * 100));
  return { ...current, progress, nextXp: current.maxXp };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-step',
    title: 'First Light',
    description: 'Complete onboarding and set your mathematical identity.',
    icon: 'Compass',
    xpBonus: 50,
    category: 'Milestones',
  },
  {
    id: 'first-solve',
    title: 'First Breakthrough',
    description: 'Solve your very first problem in the Arena.',
    icon: 'Sparkles',
    xpBonus: 60,
    category: 'Milestones',
  },
  {
    id: 'first-proof',
    title: 'First Proof',
    description: 'Save a written proof argument in the proof workspace.',
    icon: 'Feather',
    xpBonus: 80,
    category: 'Mastery',
  },
  {
    id: 'prime-hunter',
    title: 'Prime Hunter',
    description: 'Solve a Number Theory problem and explore primes in the Lab.',
    icon: 'Hash',
    xpBonus: 90,
    category: 'Exploration',
  },
  {
    id: 'notebook-scribe',
    title: 'Archivist',
    description: 'Create or edit a page inside your Smart Digital Notebook.',
    icon: 'BookOpen',
    xpBonus: 50,
    category: 'Consistency',
  },
  {
    id: 'algebra-adventurer',
    title: 'Algebra Adventurer',
    description: 'Complete a chapter in Algebra or Number Theory.',
    icon: 'Sigma',
    xpBonus: 100,
    category: 'Mastery',
  },
  {
    id: 'graph-explorer',
    title: 'Graph Explorer',
    description: 'Run 3 or more interactive experiments in the Math Laboratory.',
    icon: 'Network',
    xpBonus: 75,
    category: 'Exploration',
  },
  {
    id: 'seven-day-streak',
    title: 'Seven-Day Streak',
    description: 'Keep your mathematical curiosity alive for 7 consecutive days.',
    icon: 'Flame',
    xpBonus: 150,
    category: 'Consistency',
  },
  {
    id: 'problem-champion',
    title: 'Problem-Solving Champion',
    description: 'Solve 5 problems across the Arena.',
    icon: 'Trophy',
    xpBonus: 200,
    category: 'Mastery',
  },
  {
    id: 'master-of-induction',
    title: 'Master of Induction',
    description: 'Review flashcards and complete a full mathematical proof cycle.',
    icon: 'Award',
    xpBonus: 140,
    category: 'Mastery',
  },
];

export const WEEKLY_CHALLENGES = [
  {
    id: 'wc-1',
    title: 'Modular Rhythm',
    description: 'Solve 2 Number Theory problems or inspect 3 moduli in the Modular Wheel.',
    xpReward: 120,
    target: 2,
    tag: 'Number Theory',
  },
  {
    id: 'wc-2',
    title: 'Clean Proof Habit',
    description: 'Draft a structured proof using cases, contradiction, or induction.',
    xpReward: 100,
    target: 1,
    tag: 'Proof Writing',
  },
  {
    id: 'wc-3',
    title: 'Memory Anchor',
    description: 'Save a formula to your Revision Centre and review 3 flashcards.',
    xpReward: 80,
    target: 3,
    tag: 'Revision',
  },
];
