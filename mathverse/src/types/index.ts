export type ThemeMode = 'light' | 'dark';

export type RouteId =
  | 'landing'
  | 'dashboard'
  | 'courses'
  | 'chapter'
  | 'notebook'
  | 'arena'
  | 'lab'
  | 'mentor'
  | 'revision'
  | 'achievements'
  | 'admin';

export type ExperienceLevel = 'Beginner' | 'Explorer' | 'Contest Prep' | 'Olympiad';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Olympiad';

export type CourseCategory =
  | 'Number Theory'
  | 'Algebra'
  | 'Geometry'
  | 'Combinatorics'
  | 'Graph Theory'
  | 'Mathematical Logic'
  | 'Abstract Algebra'
  | 'Real Analysis'
  | 'Linear Algebra'
  | 'Advanced Mathematical Investigations';

export type ProblemType =
  | 'mcq'
  | 'numeric'
  | 'algebraic'
  | 'true_false'
  | 'proof'
  | 'investigation';

export interface UserProfile {
  id: string;
  displayName: string;
  grade: 'Class 8' | 'Class 9' | 'Class 10' | 'Class 11' | 'Class 12' | 'Independent';
  level: ExperienceLevel;
  interests: CourseCategory[];
  dailyGoalMinutes: number;
  dailyGoalXp: number;
  avatarId: string;
  onboarded: boolean;
  isAdmin: boolean;
  createdAt: string;
}

export interface TheoremBlock {
  id: string;
  kind: 'definition' | 'theorem' | 'lemma' | 'property';
  title: string;
  statement: string;
  note?: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  prompt: string;
  steps: string[];
  answer: string;
}

export interface Chapter {
  id: string;
  courseId: string;
  number: number;
  title: string;
  topic: CourseCategory;
  difficulty: Difficulty;
  estimatedMinutes: number;
  summary: string;
  introduction: string;
  objectives: string[];
  theorySections: { heading: string; body: string }[];
  definitionsAndTheorems: TheoremBlock[];
  workedExamples: WorkedExample[];
  labLink?: 'graph' | 'primes' | 'modular' | 'pascal' | 'graphs' | 'geometry';
  revisionSummary: string[];
  sourceStatus: 'complete' | 'sample-starter' | 'pending-import';
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: CourseCategory;
  difficulty: Difficulty;
  estimatedHours: number;
  objectives: string[];
  coverImage?: string;
  accent: 'lavender' | 'coral' | 'midnight' | 'sage';
  isFeatured?: boolean;
  isSumacShell?: boolean;
  chapters: Chapter[];
}

export interface Problem {
  id: string;
  courseId: string;
  chapterNumber: number;
  questionNumber: number;
  title: string;
  statement: string;
  type: ProblemType;
  difficulty: Difficulty;
  topic: CourseCategory;
  tags: string[];
  options?: string[];
  correctAnswer?: string;
  tolerance?: number;
  hints: string[];
  solutionSteps?: string[];
  solutionStatus: 'verified' | 'draft-review' | 'pending';
  commonMistakes?: string[];
  xpReward: number;
  isSampleStarter?: boolean;
  isDailyChallenge?: boolean;
}

export interface ProblemProgress {
  problemId: string;
  status: 'unattempted' | 'attempted' | 'solved' | 'needs_review';
  attempts: number;
  lastAnswer?: string;
  proofDraft?: string;
  hintsRevealed: number;
  markedForLater: boolean;
  solvedAt?: string;
  updatedAt: string;
}

export interface NotebookPage {
  id: string;
  notebookId: string;
  title: string;
  chapterRef?: string;
  category: 'Notes' | 'Formula Sheet' | 'Theorem Log' | 'Mistake Journal' | 'Proof Scratchpad';
  contentHtml: string;
  tags: string[];
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  subject: CourseCategory | 'General';
  color: 'lavender' | 'coral' | 'midnight' | 'sage' | 'amber';
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedFormula {
  id: string;
  title: string;
  latex: string;
  topic: CourseCategory;
  note: string;
  createdAt: string;
}

export interface BookmarkItem {
  id: string;
  kind: 'theorem' | 'definition' | 'problem' | 'chapter';
  refId: string;
  title: string;
  subtitle: string;
  latex?: string;
  topic: CourseCategory;
  createdAt: string;
}

export interface MistakeEntry {
  id: string;
  problemId?: string;
  title: string;
  topic: CourseCategory;
  whatWentWrong: string;
  correctInsight: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic: CourseCategory;
  intervalDays: number;
  ease: number;
  repetitions: number;
  dueAt: string;
}

export interface XPTransaction {
  id: string;
  amount: number;
  reason: string;
  source: 'problem' | 'chapter' | 'notebook' | 'challenge' | 'flashcard' | 'onboarding' | 'lab';
  createdAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  category: 'Milestones' | 'Mastery' | 'Consistency' | 'Exploration';
}

export interface ErrorReport {
  id: string;
  problemId: string;
  problemTitle: string;
  message: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
}

export type MentorMode =
  | 'teach'
  | 'hint'
  | 'check_reasoning'
  | 'step_by_step'
  | 'challenge';

export interface MentorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode: MentorMode;
  isDemo?: boolean;
  provider?: string;
  createdAt: string;
}

export interface WeeklyActivityPoint {
  day: string;
  xp: number;
  minutes: number;
  problems: number;
}

export interface MathVerseState {
  profile: UserProfile;
  theme: ThemeMode;
  courses: Course[];
  problems: Problem[];
  completedChapterIds: string[];
  problemProgress: Record<string, ProblemProgress>;
  notebooks: Notebook[];
  pages: NotebookPage[];
  formulas: SavedFormula[];
  bookmarks: BookmarkItem[];
  mistakes: MistakeEntry[];
  flashcards: Flashcard[];
  xpTransactions: XPTransaction[];
  unlockedAchievementIds: string[];
  streakDays: number;
  lastActiveDate: string;
  labExperimentsCount: number;
  errorReports: ErrorReport[];
  mentorMessages: MentorMessage[];
  activeCourseId: string;
  activeChapterId: string;
  activeNotebookId: string;
  activePageId: string;
  activeProblemId: string;
}
