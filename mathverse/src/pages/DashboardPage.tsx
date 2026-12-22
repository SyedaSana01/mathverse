import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Lock,
  NotebookPen,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useStore } from '../lib/store';
import { ACHIEVEMENTS } from '../data/achievements';
import { Badge, Button, DifficultyBadge, MathText, ProgressBar, ProgressRing } from '../components/ui';
import { OnboardingModal } from './OnboardingModal';

export function DashboardPage() {
  const { state, navigate, totalXp, todayXp, levelInfo } = useStore();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const featuredCourse = state.courses[0];
  const allChapters = state.courses.flatMap((c) => c.chapters);
  const completedCount = state.completedChapterIds.length;
  const coursePct = allChapters.length > 0 ? Math.round((completedCount / allChapters.length) * 100) : 0;

  const solvedCount = Object.values(state.problemProgress).filter((p) => p.status === 'solved').length;
  const goalPct = Math.min(100, Math.round((todayXp / Math.max(state.profile.dailyGoalXp, 1)) * 100));

  const dailyChallenge =
    state.problems.find((p) => p.isDailyChallenge) ?? state.problems[0];

  const recentPages = [...state.pages]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3);

  const nextChapter =
    featuredCourse.chapters.find((ch) => !state.completedChapterIds.includes(ch.id)) ??
    featuredCourse.chapters[0];

  // Real 7-day XP histogram built strictly from user's xpTransactions
  const weeklyData = useMemo(() => {
    const days: Array<{ day: string; iso: string; xp: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const xp = state.xpTransactions
        .filter((tx) => tx.createdAt.slice(0, 10) === iso)
        .reduce((s, tx) => s + tx.amount, 0);
      days.push({ day: label, iso, xp });
    }
    return days;
  }, [state.xpTransactions]);

  return (
    <div className="space-y-7">
      {/* Greeting Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent-ink)]">
            {state.profile.grade} · {state.profile.level}
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-medium tracking-tight text-[var(--ink)] sm:text-[2.2rem]">
            Welcome back, {state.profile.displayName}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            {totalXp === 0
              ? 'Your universe is freshly initialized — solve one problem or read Chapter 1 to earn your first XP.'
              : `You have earned ${totalXp} XP and solved ${solvedCount} problem${solvedCount === 1 ? '' : 's'} so far.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!state.profile.onboarded && (
            <Button variant="coral" size="sm" onClick={() => setOnboardingOpen(true)}>
              Personalize Profile
            </Button>
          )}
          <Button size="sm" onClick={() => navigate('chapter', { courseId: featuredCourse.id, chapterId: nextChapter.id })}>
            Continue Learning <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Top Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="mv-card flex items-center gap-4 p-5">
          <ProgressRing
            value={goalPct}
            label={`${goalPct}%`}
            sublabel="goal"
            color="var(--accent)"
          />
          <div>
            <div className="text-xs font-semibold text-[var(--ink-muted)]">Daily Goal</div>
            <div className="mt-0.5 whitespace-nowrap text-base font-bold text-[var(--ink)]">
              {todayXp} / {state.profile.dailyGoalXp} XP
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              ~{state.profile.dailyGoalMinutes} min focus
            </div>
          </div>
        </div>

        <div className="mv-card flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">Current Streak</span>
            <Flame className="h-5 w-5 text-[var(--coral)]" />
          </div>
          <div className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {state.streakDays}{' '}
            <span className="text-base font-semibold text-[var(--ink-muted)]">
              {state.streakDays === 1 ? 'day' : 'days'}
            </span>
          </div>
          <div className="mt-1 text-xs text-[var(--ink-secondary)]">
            {state.streakDays === 0 ? 'Start today with one quick win' : 'Keep the chain glowing'}
          </div>
        </div>

        <div className="mv-card flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">Level {levelInfo.level}</span>
            <Zap className="h-5 w-5 text-[var(--accent)]" />
          </div>
          <div className="mt-2 text-lg font-bold text-[var(--ink)]">{levelInfo.title}</div>
          <div className="mt-2">
            <ProgressBar value={levelInfo.progress} height={7} />
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[var(--ink-muted)]">
              <span>{totalXp} XP</span>
              <span>Next: {levelInfo.nextXp}</span>
            </div>
          </div>
        </div>

        <div className="mv-card flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--ink-muted)]">Course Progress</span>
            <BookOpen className="h-5 w-5 text-[var(--sage)]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            {coursePct}%
          </div>
          <div className="mt-1 text-xs text-[var(--ink-secondary)]">
            {completedCount} of {allChapters.length} chapters completed
          </div>
        </div>
      </div>

      {/* Main Split: Journey + Daily Challenge */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Continue Learning */}
          <div className="mv-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="lavender">Continue Learning</Badge>
              <DifficultyBadge difficulty={nextChapter.difficulty} />
            </div>
            <h2 className="font-editorial mt-3 text-2xl font-medium text-[var(--ink)]">
              Ch. {nextChapter.number}: {nextChapter.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {nextChapter.summary}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button onClick={() => navigate('chapter', { courseId: featuredCourse.id, chapterId: nextChapter.id })}>
                Open Chapter <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" onClick={() => navigate('notebook')}>
                <NotebookPen className="h-4 w-4" /> Open Notebook
              </Button>
            </div>
          </div>

          {/* Visual Learning Journey */}
          <div className="mv-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink)]">SUMaC Learning Journey</h3>
                <p className="text-xs text-[var(--ink-muted)]">10-chapter map — click any chapter to enter</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('courses')}>
                All courses
              </Button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {featuredCourse.chapters.map((ch) => {
                const done = state.completedChapterIds.includes(ch.id);
                const isPending = ch.sourceStatus === 'pending-import';
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigate('chapter', { courseId: featuredCourse.id, chapterId: ch.id })}
                    className={`flex cursor-pointer items-center gap-3 rounded-[13px] border p-3 text-left transition-all ${
                      done
                        ? 'border-[var(--sage)]/40 bg-[var(--sage-soft)]/50'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        done
                          ? 'bg-[var(--sage)] text-white'
                          : isPending
                          ? 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                          : 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : isPending ? <Lock className="h-3.5 w-3.5" /> : ch.number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-[var(--ink)]">{ch.title}</div>
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {ch.topic} · {isPending ? 'Notes ready · awaiting import' : `${ch.estimatedMinutes} min`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real 7-Day XP Chart */}
          <div className="mv-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[var(--ink)]">7-Day Learning Momentum</h3>
                <p className="text-xs text-[var(--ink-muted)]">Live XP earned from your recorded activity</p>
              </div>
              <Badge tone="neutral">{todayXp} XP today</Badge>
            </div>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="day" stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      color: 'var(--ink)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="xp" fill="var(--accent)" radius={[8, 8, 4, 4]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-5">
          {/* Daily Challenge */}
          {dailyChallenge && (
            <div className="mv-card p-6">
              <div className="flex items-center justify-between">
                <Badge tone="coral">Daily Challenge</Badge>
                <span className="text-xs font-bold text-[var(--coral-ink)]">+{dailyChallenge.xpReward} XP</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[var(--ink)]">{dailyChallenge.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <MathText text={dailyChallenge.statement} />
              </p>
              <Button
                variant="coral"
                className="mt-5 w-full"
                onClick={() => navigate('arena', { problemId: dailyChallenge.id })}
              >
                <Swords className="h-4 w-4" /> Solve in Arena
              </Button>
            </div>
          )}

          {/* Recently Opened Notebooks */}
          <div className="mv-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--ink)]">Recent Notebook Pages</h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('notebook')}>
                Open
              </Button>
            </div>
            <div className="space-y-2">
              {recentPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => navigate('notebook')}
                  className="flex w-full cursor-pointer items-center justify-between rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)]/50 px-3.5 py-2.5 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[var(--ink)]">{pg.title}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">{pg.category}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
                </button>
              ))}
            </div>
          </div>

          {/* Achievement Collection Preview */}
          <div className="mv-card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-[var(--ink)]">
                Achievements ({state.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
              </h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('achievements')}>
                View all
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ACHIEVEMENTS.slice(0, 4).map((ach) => {
                const earned = state.unlockedAchievementIds.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-[12px] border p-3 ${
                      earned
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/50'
                        : 'border-[var(--border)] bg-[var(--bg-subtle)]/40 opacity-75'
                    }`}
                  >
                    <Trophy className={`h-4 w-4 ${earned ? 'text-[var(--coral)]' : 'text-[var(--ink-muted)]'}`} />
                    <div className="mt-1.5 text-xs font-bold text-[var(--ink)]">{ach.title}</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">+{ach.xpBonus} XP</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommended Next Activity */}
          <div className="mv-card p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sage-soft)] text-[var(--sage)]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Recommended Next
                </div>
                <p className="mt-1 text-sm text-[var(--ink)]">
                  Explore the <strong>Modular Wheel</strong> in the Math Lab to see why{' '}
                  <MathText text="$3^k \pmod 7$" /> cycles visually.
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2 -ml-3"
                  onClick={() => navigate('lab', { labTab: 'modular' })}
                >
                  Open Modular Wheel <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <OnboardingModal
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onComplete={() => setOnboardingOpen(false)}
      />
    </div>
  );
}
