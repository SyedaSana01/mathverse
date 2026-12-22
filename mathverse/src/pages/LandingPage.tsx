import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  NotebookPen,
  Sparkles,
  Sun,
  Moon,
  Trophy,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../lib/store';
import { Button } from '../components/ui';
import { OnboardingModal } from './OnboardingModal';

export function LandingPage() {
  const { state, navigate, toggleTheme } = useStore();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const pillars = [
    {
      icon: NotebookPen,
      title: 'Smart Digital Notebook',
      description: 'Write rich notes, typeset LaTeX equations inline, highlight definitions, keep a mistake journal, and export pages to PDF.',
      tone: 'var(--accent)',
      bg: 'var(--accent-soft)',
      action: () => navigate('notebook'),
    },
    {
      icon: Compass,
      title: 'Interactive Learning Path',
      description: 'Structured theory, theorems, worked examples, collapsible hints, and side-by-side personal notes across 10 math domains.',
      tone: 'var(--coral)',
      bg: 'var(--coral-soft)',
      action: () => navigate('courses'),
    },
    {
      icon: FlaskConical,
      title: 'Math Laboratory',
      description: 'Plot functions, explore prime sieves, spin modular arithmetic wheels, inspect Pascal’s triangle, and build live graphs.',
      tone: 'var(--sage)',
      bg: 'var(--sage-soft)',
      action: () => navigate('lab'),
    },
    {
      icon: Trophy,
      title: 'Problem Arena & Rewards',
      description: 'Multi-type exercises, proof-writing workspace, streaks, XP, achievements, and spaced-repetition flashcards built for curiosity.',
      tone: 'var(--amber)',
      bg: 'var(--amber-soft)',
      action: () => navigate('arena'),
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Minimal Header */}
      <header className="mx-auto flex max-w-[1220px] items-center justify-between px-5 py-5 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-white shadow-[0_6px_18px_-6px_rgba(98,84,216,0.55)]">
            ∑
          </div>
          <span className="text-lg font-extrabold tracking-tight">MathVerse</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            {state.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate('courses')}>
            Sample Lessons
          </Button>
          <Button size="sm" onClick={() => navigate('dashboard')}>
            Open Workspace
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-[1220px] items-center gap-10 px-5 pt-6 pb-16 lg:grid-cols-12 lg:px-8 lg:pt-10 lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-6"
        >
          <div className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
            For Classes 8–12 &amp; Contest Explorers
          </div>
          <h1 className="font-editorial text-[2.6rem] leading-[1.06] font-medium tracking-[-0.02em] text-[var(--ink)] sm:text-[3.4rem] lg:text-[3.75rem]">
            Think. Explore. Solve. Become a Mathematician.
          </h1>
          <p className="mt-5 max-w-[520px] text-[1.05rem] leading-relaxed text-[var(--ink-secondary)]">
            MathVerse is your personal mathematical universe — combining the clarity of an interactive textbook, the freedom of a LaTeX notebook, the playfulness of a lab, and the rigor of proof writing.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => setOnboardingOpen(true)}>
              Start Your Universe <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('courses')}>
              <BookOpen className="h-4 w-4" /> Explore Sample Lessons
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--ink-muted)]">
            <span>No sign-in required to explore</span>
            <span>·</span>
            <span>Live KaTeX &amp; Tiptap Notebook</span>
            <span>·</span>
            <span>Ready for SUMaC 100-problem import</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="overflow-hidden rounded-[26px] border border-[var(--border)] bg-[#faf8f5] shadow-[var(--shadow-lg)]">
            <img
              src="/images/mathverse-hero.jpg"
              alt="Geometric polyhedra, golden ratio spiral, and coral and lavender nodes on warm cream paper"
              className="h-full w-full object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* Four Experiences */}
      <section className="mx-auto max-w-[1220px] px-5 pb-20 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              Four experiences, one calm workspace
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
              Designed to replace fragmented PDFs, loose scratch paper, and dry school portals.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('mentor')}>
            <Sparkles className="h-4 w-4 text-[var(--coral)]" /> Try AI Mentor
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <button
                key={p.title}
                type="button"
                onClick={p.action}
                className="mv-card mv-card-interactive flex cursor-pointer flex-col items-start p-5 text-left"
              >
                <div
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-[13px]"
                  style={{ backgroundColor: p.bg, color: p.tone }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-[15.5px] font-bold text-[var(--ink)]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured SUMaC Import Callout */}
      <section className="mx-auto max-w-[1220px] px-5 pb-20 lg:px-8">
        <div className="mv-card grid overflow-hidden lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 lg:col-span-7 lg:p-10">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--coral-ink)]">
              Featured Course Shell
            </div>
            <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[var(--ink)]">
              SUMaC Mathematics — Advanced Foundations
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
              All 10 chapters are structured and ready for exploration with starter notes, theorems, worked examples, and a built-in bulk importer so you can paste your exact 100-problem preparation book with original numbering intact.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => navigate('chapter', { courseId: 'sumac-foundations', chapterId: 'sumac-ch-1' })}>
                Read Chapter 1 <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" onClick={() => navigate('admin')}>
                Import 100 Problems
              </Button>
            </div>
          </div>
          <div className="bg-[#f6f3ee] lg:col-span-5">
            <img
              src="/images/sumac-course.jpg"
              alt="Modular arithmetic circle and network graph artwork"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onComplete={() => {
          setOnboardingOpen(false);
          navigate('dashboard');
        }}
      />
    </div>
  );
}
