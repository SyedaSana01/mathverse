import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search, Target } from 'lucide-react';
import { useStore } from '../lib/store';
import { COURSE_CATEGORIES } from '../data/achievements';
import { Badge, Button, DifficultyBadge, EmptyState, ProgressBar } from '../components/ui';
import type { CourseCategory, Difficulty } from '../types';

export function CoursesPage() {
  const { state, navigate } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CourseCategory | 'All'>('All');
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.courses.filter((c) => {
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.chapters.some((ch) => ch.title.toLowerCase().includes(q) || ch.topic.toLowerCase().includes(q));
      const matchCat =
        category === 'All' ||
        c.category === category ||
        c.chapters.some((ch) => ch.topic === category);
      const matchDiff = difficulty === 'All' || c.difficulty === difficulty;
      return matchQ && matchCat && matchDiff;
    });
  }, [state.courses, query, category, difficulty]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
            Explore Mathematics
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Courses organized from school enrichment up through olympiad &amp; SUMaC-style proof writing.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('admin')}>
          Import SUMaC 100 Problems
        </Button>
      </div>

      {/* Filters */}
      <div className="mv-card space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              className="mv-input !pl-10"
              placeholder="Search courses, chapters, or topics…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <select
              className="mv-input"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty | 'All')}
            >
              <option value="All">All difficulties</option>
              {(['Easy', 'Medium', 'Hard', 'Olympiad'] as const).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...COURSE_CATEGORIES] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Course Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No matching courses"
          description="Try clearing your search or choosing a broader difficulty filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setDifficulty('All');
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((course) => {
            const totalCh = course.chapters.length;
            const doneCh = course.chapters.filter((ch) =>
              state.completedChapterIds.includes(ch.id)
            ).length;
            const pct = totalCh > 0 ? Math.round((doneCh / totalCh) * 100) : 0;
            const probCount = state.problems.filter((p) => p.courseId === course.id).length;

            return (
              <div key={course.id} className="mv-card mv-card-interactive flex flex-col overflow-hidden">
                {course.coverImage && (
                  <div className="h-44 overflow-hidden border-b border-[var(--border)] bg-[#f6f3ee]">
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="lavender">{course.category}</Badge>
                    <DifficultyBadge difficulty={course.difficulty} />
                    {course.isSumacShell && (
                      <Badge tone="amber">Ready for 100-problem import</Badge>
                    )}
                  </div>

                  <h2 className="font-editorial mt-3 text-2xl font-medium text-[var(--ink)]">
                    {course.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" /> {totalCh} chapter{totalCh === 1 ? '' : 's'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> ~{course.estimatedHours} hrs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5" /> {probCount} loaded problem{probCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  {course.objectives.length > 0 && (
                    <ul className="mt-4 space-y-1 border-t border-[var(--border)] pt-3 text-xs text-[var(--ink-secondary)]">
                      {course.objectives.slice(0, 2).map((obj, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="text-[var(--accent)]">•</span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="text-[var(--ink-muted)]">Progress</span>
                      <span className="text-[var(--ink)]">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} color={pct === 100 ? 'sage' : 'accent'} height={7} />
                    <Button
                      className="mt-4 w-full"
                      onClick={() =>
                        navigate('chapter', {
                          courseId: course.id,
                          chapterId: course.chapters[0]?.id,
                        })
                      }
                    >
                      {doneCh > 0 ? 'Continue Course' : 'Open Chapter 1'}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
