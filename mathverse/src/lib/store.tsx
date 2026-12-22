import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_COURSES } from '../data/courses';
import { INITIAL_PROBLEMS } from '../data/problems';
import { ACHIEVEMENTS, computeLevel } from '../data/achievements';
import type {
  BookmarkItem,
  CourseCategory,
  ErrorReport,
  MathVerseState,
  MentorMessage,
  MistakeEntry,
  Notebook,
  NotebookPage,
  Problem,
  ProblemProgress,
  RouteId,
  SavedFormula,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'mathverse_state_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildInitialState(): MathVerseState {
  const now = new Date().toISOString();
  const starterNotebookId = 'nb-starter-nt';
  const starterPageId = 'pg-starter-1';

  return {
    profile: {
      id: 'local-student',
      displayName: 'Explorer',
      grade: 'Class 10',
      level: 'Explorer',
      interests: ['Number Theory', 'Combinatorics', 'Geometry'],
      dailyGoalMinutes: 25,
      dailyGoalXp: 100,
      avatarId: 'ramanujan',
      onboarded: false,
      isAdmin: true, // Local workspace owner can test Content Manager & SUMaC Importer
      createdAt: now,
    },
    theme: 'light',
    courses: INITIAL_COURSES,
    problems: INITIAL_PROBLEMS,
    completedChapterIds: [],
    problemProgress: {},
    notebooks: [
      {
        id: starterNotebookId,
        title: 'SUMaC Study Journal',
        subject: 'Number Theory',
        color: 'lavender',
        description: 'Personal theorems, proof sketches, and observations across chapters.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'nb-mistakes',
        title: 'Mistake Journal',
        subject: 'General',
        color: 'coral',
        description: 'Track tricky edge cases, missed hypotheses, and aha moments.',
        createdAt: now,
        updatedAt: now,
      },
    ],
    pages: [
      {
        id: starterPageId,
        notebookId: starterNotebookId,
        title: 'Welcome & Modular Arithmetic Notes',
        chapterRef: 'SUMaC Ch. 1',
        category: 'Notes',
        contentHtml: `<h1>Modular Arithmetic Foundations</h1>
<p>Writing <span data-latex="a \\equiv b \\pmod{m}" data-display="false"></span> means that <strong>m divides (a − b)</strong>.</p>
<p><span data-latex="a^{p-1} \\equiv 1 \\pmod{p} \\quad \\text{whenever } p \\text{ is prime and } p \\nmid a" data-display="true"></span></p>
<blockquote><strong>Key Observation:</strong> Before cancelling a factor <em>c</em> in a congruence, always verify that gcd(c, m) = 1.</blockquote>
<ul>
  <li>Squares modulo 4 are only 0 or 1.</li>
  <li>Squares modulo 3 are only 0 or 1.</li>
</ul>
<p><em>Click any purple formula to edit its LaTeX, or use the Equation button in the toolbar to insert new math.</em></p>`,
        tags: ['number theory', 'modular', 'starter'],
        pinned: true,
        createdAt: now,
        updatedAt: now,
      },
    ],
    formulas: [
      {
        id: 'fm-1',
        title: 'Fermat’s Little Theorem',
        latex: 'a^{p-1} \\equiv 1 \\pmod{p}',
        topic: 'Number Theory',
        note: 'Valid for prime p when p does not divide a.',
        createdAt: now,
      },
      {
        id: 'fm-2',
        title: 'Handshaking Lemma',
        latex: '\\sum_{v \\in V} \\deg(v) = 2|E|',
        topic: 'Graph Theory',
        note: 'Sum of degrees is always even in a finite undirected graph.',
        createdAt: now,
      },
      {
        id: 'fm-3',
        title: 'Vieta’s Formulas (Quadratic)',
        latex: 'r_1 + r_2 = -\\frac{b}{a}, \\quad r_1 r_2 = \\frac{c}{a}',
        topic: 'Algebra',
        note: 'Connects roots and coefficients of ax² + bx + c = 0.',
        createdAt: now,
      },
    ],
    bookmarks: [],
    mistakes: [],
    flashcards: [
      {
        id: 'fc-1',
        front: 'What is the remainder of any perfect square modulo $4$?',
        back: 'Always $0$ (if even) or $1$ (if odd). Never $2$ or $3$.',
        topic: 'Number Theory',
        intervalDays: 1,
        ease: 2.5,
        repetitions: 0,
        dueAt: todayIso(),
      },
      {
        id: 'fc-2',
        front: 'State the logical equivalence of $P \\implies Q$.',
        back: 'Its contrapositive: $\\neg Q \\implies \\neg P$ (not its converse!).',
        topic: 'Mathematical Logic',
        intervalDays: 1,
        ease: 2.5,
        repetitions: 0,
        dueAt: todayIso(),
      },
      {
        id: 'fc-3',
        front: 'How many diagonals does a convex $n$-gon have?',
        back: '$\\frac{n(n-3)}{2}$ diagonals.',
        topic: 'Geometry',
        intervalDays: 1,
        ease: 2.5,
        repetitions: 0,
        dueAt: todayIso(),
      },
      {
        id: 'fc-4',
        front: 'When does a connected graph have an Eulerian circuit?',
        back: 'When every vertex has even degree (0 odd-degree vertices).',
        topic: 'Graph Theory',
        intervalDays: 1,
        ease: 2.5,
        repetitions: 0,
        dueAt: todayIso(),
      },
    ],
    xpTransactions: [],
    unlockedAchievementIds: [],
    streakDays: 0,
    lastActiveDate: '',
    labExperimentsCount: 0,
    errorReports: [],
    mentorMessages: [],
    activeCourseId: 'sumac-foundations',
    activeChapterId: 'sumac-ch-1',
    activeNotebookId: starterNotebookId,
    activePageId: starterPageId,
    activeProblemId: 'prob-nt-1',
  };
}

function loadState(): MathVerseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<MathVerseState>;
    const base = buildInitialState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile ?? {}) },
      courses: Array.isArray(parsed.courses) && parsed.courses.length > 0 ? parsed.courses : base.courses,
      problems: Array.isArray(parsed.problems) && parsed.problems.length > 0 ? parsed.problems : base.problems,
    };
  } catch {
    return buildInitialState();
  }
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'accent' | 'sage' | 'coral' | 'amber';
}

interface StoreContextValue {
  state: MathVerseState;
  route: RouteId;
  navigate: (route: RouteId, opts?: { courseId?: string; chapterId?: string; problemId?: string; labTab?: string }) => void;
  requestedLabTab: string | null;
  clearRequestedLabTab: () => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  notify: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  totalXp: number;
  todayXp: number;
  levelInfo: ReturnType<typeof computeLevel>;
  toggleTheme: () => void;
  updateProfile: (patch: Partial<UserProfile>, awardOnboarding?: boolean) => void;
  completeChapter: (chapterId: string) => void;
  recordProblemAttempt: (problemId: string, correct: boolean, answer?: string) => void;
  saveProofDraft: (problemId: string, draft: string) => void;
  revealHint: (problemId: string, count: number) => void;
  toggleMarkForLater: (problemId: string) => void;
  createNotebook: (data: Pick<Notebook, 'title' | 'subject' | 'color' | 'description'>) => Notebook;
  deleteNotebook: (notebookId: string) => void;
  createPage: (notebookId: string, title: string, category?: NotebookPage['category']) => NotebookPage;
  updatePage: (pageId: string, patch: Partial<Pick<NotebookPage, 'title' | 'contentHtml' | 'tags' | 'category' | 'pinned' | 'chapterRef'>>) => void;
  deletePage: (pageId: string) => void;
  setActiveNotebook: (notebookId: string) => void;
  setActivePage: (pageId: string) => void;
  addFormula: (formula: Omit<SavedFormula, 'id' | 'createdAt'>) => void;
  deleteFormula: (id: string) => void;
  toggleBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => void;
  addMistake: (entry: Omit<MistakeEntry, 'id' | 'createdAt'>) => void;
  deleteMistake: (id: string) => void;
  addFlashcard: (front: string, back: string, topic: CourseCategory) => void;
  reviewFlashcard: (id: string, quality: 'again' | 'good' | 'easy') => void;
  deleteFlashcard: (id: string) => void;
  recordLabExperiment: (label: string) => void;
  addErrorReport: (problemId: string, problemTitle: string, message: string) => void;
  updateErrorReportStatus: (id: string, status: ErrorReport['status']) => void;
  addMentorMessage: (msg: Omit<MentorMessage, 'id' | 'createdAt'>) => void;
  clearMentorMessages: () => void;
  addProblem: (problem: Omit<Problem, 'id'>) => void;
  updateProblem: (id: string, patch: Partial<Problem>) => void;
  deleteProblem: (id: string) => void;
  importProblemsBulk: (problems: Array<Omit<Problem, 'id'>>) => number;
  addChapterToCourse: (courseId: string, title: string, topic: CourseCategory, summary: string) => void;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const VALID_ROUTES: RouteId[] = [
  'landing',
  'dashboard',
  'courses',
  'chapter',
  'notebook',
  'arena',
  'lab',
  'mentor',
  'revision',
  'achievements',
  'admin',
];

function readHashRoute(): RouteId {
  const clean = window.location.hash.replace(/^#\/?/, '').split('?')[0] as RouteId;
  if (VALID_ROUTES.includes(clean)) return clean;
  return 'landing';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MathVerseState>(loadState);
  const [route, setRoute] = useState<RouteId>(() => {
    const initial = readHashRoute();
    const st = loadState();
    if (initial === 'landing' && st.profile.onboarded) return 'dashboard';
    return initial;
  });
  const [requestedLabTab, setRequestedLabTab] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota warnings gracefully
    }
  }, [state]);

  // Apply theme class to document element
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [state.theme]);

  // Sync hash changes
  useEffect(() => {
    const onHash = () => setRoute(readHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const notify = (title: string, description?: string, tone: ToastItem['tone'] = 'accent') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const navigate: StoreContextValue['navigate'] = (nextRoute, opts) => {
    if (opts?.courseId || opts?.chapterId || opts?.problemId) {
      setState((prev) => ({
        ...prev,
        activeCourseId: opts.courseId ?? prev.activeCourseId,
        activeChapterId: opts.chapterId ?? prev.activeChapterId,
        activeProblemId: opts.problemId ?? prev.activeProblemId,
      }));
    }
    if (opts?.labTab) setRequestedLabTab(opts.labTab);
    setRoute(nextRoute);
    window.location.hash = `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const touchStreakAndAward = (
    prev: MathVerseState,
    amount: number,
    reason: string,
    source: MathVerseState['xpTransactions'][number]['source']
  ): MathVerseState => {
    const today = todayIso();
    let streakDays = prev.streakDays;
    if (prev.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      streakDays = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
    }

    const tx = {
      id: uid('xp'),
      amount,
      reason,
      source,
      createdAt: new Date().toISOString(),
    };
    const next: MathVerseState = {
      ...prev,
      streakDays,
      lastActiveDate: today,
      xpTransactions: [tx, ...prev.xpTransactions],
    };
    return evaluateAchievements(next);
  };

  const evaluateAchievements = (curr: MathVerseState): MathVerseState => {
    const unlocked = new Set(curr.unlockedAchievementIds);
    const newlyUnlocked: string[] = [];

    const solvedCount = Object.values(curr.problemProgress).filter((p) => p.status === 'solved').length;
    const hasProof = Object.values(curr.problemProgress).some((p) => (p.proofDraft ?? '').trim().length >= 25);
    const solvedNT = curr.problems.some(
      (pr) => pr.topic === 'Number Theory' && curr.problemProgress[pr.id]?.status === 'solved'
    );
    const completedAlgOrNt = curr.courses
      .flatMap((c) => c.chapters)
      .some(
        (ch) =>
          (ch.topic === 'Algebra' || ch.topic === 'Number Theory') &&
          curr.completedChapterIds.includes(ch.id)
      );

    const check = (id: string, cond: boolean) => {
      if (cond && !unlocked.has(id)) {
        unlocked.add(id);
        newlyUnlocked.push(id);
      }
    };

    check('first-step', curr.profile.onboarded);
    check('first-solve', solvedCount >= 1);
    check('first-proof', hasProof);
    check('prime-hunter', solvedNT && curr.labExperimentsCount >= 1);
    check('notebook-scribe', curr.pages.length >= 2);
    check('algebra-adventurer', completedAlgOrNt);
    check('graph-explorer', curr.labExperimentsCount >= 3);
    check('seven-day-streak', curr.streakDays >= 7);
    check('problem-champion', solvedCount >= 5);
    check('master-of-induction', hasProof && curr.flashcards.some((f) => f.repetitions >= 1));

    if (newlyUnlocked.length === 0) return curr;

    const bonusTxs = newlyUnlocked.map((id) => {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      window.setTimeout(() => {
        notify(`Achievement unlocked: ${def?.title ?? id}`, `+${def?.xpBonus ?? 50} bonus XP`, 'coral');
      }, 200);
      return {
        id: uid('xp-badge'),
        amount: def?.xpBonus ?? 50,
        reason: `Badge: ${def?.title ?? id}`,
        source: 'challenge' as const,
        createdAt: new Date().toISOString(),
      };
    });

    return {
      ...curr,
      unlockedAchievementIds: Array.from(unlocked),
      xpTransactions: [...bonusTxs, ...curr.xpTransactions],
    };
  };

  const totalXp = useMemo(
    () => state.xpTransactions.reduce((sum, tx) => sum + tx.amount, 0),
    [state.xpTransactions]
  );

  const todayXp = useMemo(() => {
    const today = todayIso();
    return state.xpTransactions
      .filter((tx) => tx.createdAt.slice(0, 10) === today)
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [state.xpTransactions]);

  const levelInfo = useMemo(() => computeLevel(totalXp), [totalXp]);

  const toggleTheme = () => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const updateProfile = (patch: Partial<UserProfile>, awardOnboarding = false) => {
    setState((prev) => {
      let next: MathVerseState = { ...prev, profile: { ...prev.profile, ...patch } };
      if (awardOnboarding && !prev.profile.onboarded) {
        next = touchStreakAndAward(next, 50, 'Completed MathVerse onboarding', 'onboarding');
        notify('Welcome to MathVerse!', 'Earned +50 XP to launch your universe.', 'sage');
      }
      return evaluateAchievements(next);
    });
  };

  const completeChapter = (chapterId: string) => {
    setState((prev) => {
      if (prev.completedChapterIds.includes(chapterId)) return prev;
      const ch = prev.courses.flatMap((c) => c.chapters).find((c) => c.id === chapterId);
      const next: MathVerseState = {
        ...prev,
        completedChapterIds: [...prev.completedChapterIds, chapterId],
      };
      notify('Chapter completed!', `${ch?.title ?? 'Chapter'} (+60 XP)`, 'sage');
      return touchStreakAndAward(next, 60, `Completed chapter: ${ch?.title ?? chapterId}`, 'chapter');
    });
  };

  const recordProblemAttempt = (problemId: string, correct: boolean, answer?: string) => {
    const prob = state.problems.find((p) => p.id === problemId);
    setState((prev) => {
      const existing: ProblemProgress = prev.problemProgress[problemId] ?? {
        problemId,
        status: 'unattempted',
        attempts: 0,
        hintsRevealed: 0,
        markedForLater: false,
        updatedAt: new Date().toISOString(),
      };
      const alreadySolved = existing.status === 'solved';
      const updated: ProblemProgress = {
        ...existing,
        status: correct ? 'solved' : alreadySolved ? 'solved' : 'attempted',
        attempts: existing.attempts + 1,
        lastAnswer: answer ?? existing.lastAnswer,
        solvedAt: correct ? existing.solvedAt ?? new Date().toISOString() : existing.solvedAt,
        updatedAt: new Date().toISOString(),
      };
      const next: MathVerseState = {
        ...prev,
        problemProgress: { ...prev.problemProgress, [problemId]: updated },
      };
      if (correct && !alreadySolved) {
        const reward = prob?.xpReward ?? 45;
        notify('Solved!', `+${reward} XP earned for "${prob?.title ?? 'Problem'}"`, 'sage');
        return touchStreakAndAward(next, reward, `Solved: ${prob?.title ?? problemId}`, 'problem');
      }
      return evaluateAchievements(next);
    });
  };

  const saveProofDraft = (problemId: string, draft: string) => {
    setState((prev) => {
      const existing: ProblemProgress = prev.problemProgress[problemId] ?? {
        problemId,
        status: 'unattempted',
        attempts: 0,
        hintsRevealed: 0,
        markedForLater: false,
        updatedAt: new Date().toISOString(),
      };
      const isFirstSubstantial = (existing.proofDraft ?? '').trim().length < 25 && draft.trim().length >= 25;
      const next: MathVerseState = {
        ...prev,
        problemProgress: {
          ...prev.problemProgress,
          [problemId]: {
            ...existing,
            proofDraft: draft,
            status: existing.status === 'unattempted' ? 'attempted' : existing.status,
            updatedAt: new Date().toISOString(),
          },
        },
      };
      if (isFirstSubstantial) {
        notify('Proof draft saved', '+25 XP for writing mathematical reasoning!', 'accent');
        return touchStreakAndAward(next, 25, 'Drafted proof reasoning', 'problem');
      }
      return evaluateAchievements(next);
    });
  };

  const revealHint = (problemId: string, count: number) => {
    setState((prev) => {
      const existing: ProblemProgress = prev.problemProgress[problemId] ?? {
        problemId,
        status: 'unattempted',
        attempts: 0,
        hintsRevealed: 0,
        markedForLater: false,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        problemProgress: {
          ...prev.problemProgress,
          [problemId]: { ...existing, hintsRevealed: Math.max(existing.hintsRevealed, count) },
        },
      };
    });
  };

  const toggleMarkForLater = (problemId: string) => {
    setState((prev) => {
      const existing: ProblemProgress = prev.problemProgress[problemId] ?? {
        problemId,
        status: 'unattempted',
        attempts: 0,
        hintsRevealed: 0,
        markedForLater: false,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        problemProgress: {
          ...prev.problemProgress,
          [problemId]: { ...existing, markedForLater: !existing.markedForLater },
        },
      };
    });
  };

  const createNotebook: StoreContextValue['createNotebook'] = (data) => {
    const now = new Date().toISOString();
    const nb: Notebook = { id: uid('nb'), ...data, createdAt: now, updatedAt: now };
    setState((prev) => ({
      ...prev,
      notebooks: [nb, ...prev.notebooks],
      activeNotebookId: nb.id,
    }));
    notify('Notebook created', nb.title, 'accent');
    return nb;
  };

  const deleteNotebook = (notebookId: string) => {
    setState((prev) => {
      const remainingNbs = prev.notebooks.filter((n) => n.id !== notebookId);
      const remainingPages = prev.pages.filter((p) => p.notebookId !== notebookId);
      const nextNb = remainingNbs[0]?.id ?? '';
      const nextPg = remainingPages.find((p) => p.notebookId === nextNb)?.id ?? '';
      return {
        ...prev,
        notebooks: remainingNbs,
        pages: remainingPages,
        activeNotebookId: prev.activeNotebookId === notebookId ? nextNb : prev.activeNotebookId,
        activePageId: prev.pages.find((p) => p.id === prev.activePageId)?.notebookId === notebookId ? nextPg : prev.activePageId,
      };
    });
  };

  const createPage: StoreContextValue['createPage'] = (notebookId, title, category = 'Notes') => {
    const now = new Date().toISOString();
    const page: NotebookPage = {
      id: uid('pg'),
      notebookId,
      title,
      category,
      contentHtml: `<h1>${title}</h1><p>Start writing your ideas, observations, or proofs here…</p>`,
      tags: [],
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => {
      const next: MathVerseState = {
        ...prev,
        pages: [page, ...prev.pages],
        activeNotebookId: notebookId,
        activePageId: page.id,
        notebooks: prev.notebooks.map((nb) => (nb.id === notebookId ? { ...nb, updatedAt: now } : nb)),
      };
      return evaluateAchievements(next);
    });
    return page;
  };

  const updatePage: StoreContextValue['updatePage'] = (pageId, patch) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => (p.id === pageId ? { ...p, ...patch, updatedAt: now } : p)),
    }));
  };

  const deletePage = (pageId: string) => {
    setState((prev) => {
      const remaining = prev.pages.filter((p) => p.id !== pageId);
      return {
        ...prev,
        pages: remaining,
        activePageId: prev.activePageId === pageId ? (remaining[0]?.id ?? '') : prev.activePageId,
      };
    });
  };

  const addFormula: StoreContextValue['addFormula'] = (formula) => {
    setState((prev) => ({
      ...prev,
      formulas: [{ id: uid('fm'), ...formula, createdAt: new Date().toISOString() }, ...prev.formulas],
    }));
    notify('Formula saved', formula.title, 'sage');
  };

  const deleteFormula = (id: string) => {
    setState((prev) => ({ ...prev, formulas: prev.formulas.filter((f) => f.id !== id) }));
  };

  const toggleBookmark: StoreContextValue['toggleBookmark'] = (item) => {
    setState((prev) => {
      const exists = prev.bookmarks.find((b) => b.refId === item.refId && b.kind === item.kind);
      if (exists) {
        notify('Bookmark removed', item.title, 'neutral' as ToastItem['tone']);
        return { ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== exists.id) };
      }
      notify('Bookmarked for revision', item.title, 'accent');
      return {
        ...prev,
        bookmarks: [{ id: uid('bm'), ...item, createdAt: new Date().toISOString() }, ...prev.bookmarks],
      };
    });
  };

  const addMistake: StoreContextValue['addMistake'] = (entry) => {
    setState((prev) => ({
      ...prev,
      mistakes: [{ id: uid('ms'), ...entry, createdAt: new Date().toISOString() }, ...prev.mistakes],
    }));
    notify('Added to mistake journal', entry.title, 'amber');
  };

  const deleteMistake = (id: string) => {
    setState((prev) => ({ ...prev, mistakes: prev.mistakes.filter((m) => m.id !== id) }));
  };

  const addFlashcard = (front: string, back: string, topic: CourseCategory) => {
    setState((prev) => ({
      ...prev,
      flashcards: [
        {
          id: uid('fc'),
          front,
          back,
          topic,
          intervalDays: 1,
          ease: 2.5,
          repetitions: 0,
          dueAt: todayIso(),
        },
        ...prev.flashcards,
      ],
    }));
    notify('Flashcard created', topic, 'sage');
  };

  const reviewFlashcard = (id: string, quality: 'again' | 'good' | 'easy') => {
    setState((prev) => {
      const cards = prev.flashcards.map((c) => {
        if (c.id !== id) return c;
        let interval = c.intervalDays;
        let ease = c.ease;
        let reps = c.repetitions;
        if (quality === 'again') {
          reps = 0;
          interval = 1;
          ease = Math.max(1.3, ease - 0.2);
        } else if (quality === 'good') {
          reps += 1;
          interval = reps === 1 ? 1 : Math.round(interval * ease);
        } else {
          reps += 1;
          ease += 0.15;
          interval = Math.max(2, Math.round(interval * ease * 1.3));
        }
        const dueDate = new Date(Date.now() + interval * 86400000).toISOString().slice(0, 10);
        return { ...c, intervalDays: interval, ease, repetitions: reps, dueAt: dueDate };
      });
      return touchStreakAndAward({ ...prev, flashcards: cards }, 10, 'Reviewed spaced-repetition flashcard', 'flashcard');
    });
  };

  const deleteFlashcard = (id: string) => {
    setState((prev) => ({ ...prev, flashcards: prev.flashcards.filter((f) => f.id !== id) }));
  };

  const recordLabExperiment = (label: string) => {
    setState((prev) => {
      const next: MathVerseState = { ...prev, labExperimentsCount: prev.labExperimentsCount + 1 };
      if (prev.labExperimentsCount < 5) {
        return touchStreakAndAward(next, 15, `Lab experiment: ${label}`, 'lab');
      }
      return evaluateAchievements(next);
    });
  };

  const addErrorReport = (problemId: string, problemTitle: string, message: string) => {
    setState((prev) => ({
      ...prev,
      errorReports: [
        { id: uid('rep'), problemId, problemTitle, message, status: 'open', createdAt: new Date().toISOString() },
        ...prev.errorReports,
      ],
    }));
    notify('Error report submitted', 'Visible inside Content Manager for review.', 'amber');
  };

  const updateErrorReportStatus = (id: string, status: ErrorReport['status']) => {
    setState((prev) => ({
      ...prev,
      errorReports: prev.errorReports.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
  };

  const addMentorMessage = (msg: Omit<MentorMessage, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      mentorMessages: [...prev.mentorMessages, { id: uid('mm'), ...msg, createdAt: new Date().toISOString() }],
    }));
  };

  const clearMentorMessages = () => setState((prev) => ({ ...prev, mentorMessages: [] }));

  const addProblem = (problem: Omit<Problem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      problems: [{ id: uid('prob'), ...problem }, ...prev.problems],
    }));
    notify('Problem added', problem.title, 'sage');
  };

  const updateProblem = (id: string, patch: Partial<Problem>) => {
    setState((prev) => ({
      ...prev,
      problems: prev.problems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProblem = (id: string) => {
    setState((prev) => ({ ...prev, problems: prev.problems.filter((p) => p.id !== id) }));
  };

  const importProblemsBulk = (incoming: Array<Omit<Problem, 'id'>>): number => {
    const withIds = incoming.map((p, idx) => ({
      ...p,
      id: `sumac-imp-${Date.now().toString(36)}-${idx + 1}`,
      isSampleStarter: false,
    }));
    setState((prev) => ({
      ...prev,
      problems: [...withIds, ...prev.problems],
    }));
    notify(`Imported ${withIds.length} problems`, 'Preserved original numbering and statements.', 'sage');
    return withIds.length;
  };

  const addChapterToCourse = (courseId: string, title: string, topic: CourseCategory, summary: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        const nextNum = course.chapters.length + 1;
        return {
          ...course,
          chapters: [
            ...course.chapters,
            {
              id: uid('ch'),
              courseId,
              number: nextNum,
              title,
              topic,
              difficulty: 'Medium',
              estimatedMinutes: 40,
              summary,
              introduction: summary,
              objectives: ['Master core definitions and solve accompanying chapter problems.'],
              theorySections: [{ heading: 'Overview', body: summary }],
              definitionsAndTheorems: [],
              workedExamples: [],
              revisionSummary: [],
              sourceStatus: 'pending-import',
            },
          ],
        };
      }),
    }));
    notify('Chapter created', title, 'sage');
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(buildInitialState());
    navigate('landing');
    notify('Workspace reset', 'Restored clean MathVerse starter state.', 'amber');
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        route,
        navigate,
        requestedLabTab,
        clearRequestedLabTab: () => setRequestedLabTab(null),
        toasts,
        dismissToast,
        notify,
        totalXp,
        todayXp,
        levelInfo,
        toggleTheme,
        updateProfile,
        completeChapter,
        recordProblemAttempt,
        saveProofDraft,
        revealHint,
        toggleMarkForLater,
        createNotebook,
        deleteNotebook,
        createPage,
        updatePage,
        deletePage,
        setActiveNotebook: (activeNotebookId) => setState((p) => ({ ...p, activeNotebookId })),
        setActivePage: (activePageId) => setState((p) => ({ ...p, activePageId })),
        addFormula,
        deleteFormula,
        toggleBookmark,
        addMistake,
        deleteMistake,
        addFlashcard,
        reviewFlashcard,
        deleteFlashcard,
        recordLabExperiment,
        addErrorReport,
        updateErrorReportStatus,
        addMentorMessage,
        clearMentorMessages,
        addProblem,
        updateProblem,
        deleteProblem,
        importProblemsBulk,
        addChapterToCourse,
        resetAllData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
