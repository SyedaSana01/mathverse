import { Award, CheckCircle2, Flame, Trophy, Zap } from 'lucide-react';
import { ACHIEVEMENTS, LEVELS, WEEKLY_CHALLENGES } from '../data/achievements';
import { useStore } from '../lib/store';
import { Badge, ProgressBar } from '../components/ui';

export function AchievementsPage() {
  const { state, totalXp, levelInfo } = useStore();
  const solvedCount = Object.values(state.problemProgress).filter((p) => p.status === 'solved').length;
  const proofCount = Object.values(state.problemProgress).filter((p) => (p.proofDraft ?? '').trim().length >= 25).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
          Achievements &amp; Progress
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Celebrate consistency, proofs drafted, and curiosity — private to your personal universe.
        </p>
      </div>

      {/* Level Banner */}
      <div className="mv-card grid gap-6 p-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <Badge tone="coral">Explorer Level {levelInfo.level}</Badge>
          <h2 className="font-editorial mt-2 text-3xl font-medium text-[var(--ink)]">
            {levelInfo.title}
          </h2>
          <div className="mt-4 max-w-md">
            <ProgressBar value={levelInfo.progress} height={10} />
            <div className="mt-1.5 flex justify-between text-xs font-semibold text-[var(--ink-muted)]">
              <span>{totalXp} XP total</span>
              <span>Next level at {levelInfo.nextXp} XP</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 md:col-span-5">
          <div className="rounded-[14px] bg-[var(--bg-subtle)] p-3 text-center">
            <Flame className="mx-auto h-5 w-5 text-[var(--coral)]" />
            <div className="mt-1 text-xl font-extrabold text-[var(--ink)]">{state.streakDays}</div>
            <div className="text-[10px] font-semibold text-[var(--ink-muted)]">Streak days</div>
          </div>
          <div className="rounded-[14px] bg-[var(--bg-subtle)] p-3 text-center">
            <CheckCircle2 className="mx-auto h-5 w-5 text-[var(--sage)]" />
            <div className="mt-1 text-xl font-extrabold text-[var(--ink)]">{solvedCount}</div>
            <div className="text-[10px] font-semibold text-[var(--ink-muted)]">Solved</div>
          </div>
          <div className="rounded-[14px] bg-[var(--bg-subtle)] p-3 text-center">
            <Award className="mx-auto h-5 w-5 text-[var(--accent)]" />
            <div className="mt-1 text-xl font-extrabold text-[var(--ink)]">{proofCount}</div>
            <div className="text-[10px] font-semibold text-[var(--ink-muted)]">Proof drafts</div>
          </div>
        </div>
      </div>

      {/* Weekly Challenges */}
      <div>
        <h2 className="mb-3 text-lg font-bold text-[var(--ink)]">Weekly Challenges</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {WEEKLY_CHALLENGES.map((wc) => (
            <div key={wc.id} className="mv-card p-5">
              <div className="flex items-center justify-between">
                <Badge tone="lavender">{wc.tag}</Badge>
                <span className="text-xs font-bold text-[var(--coral-ink)]">+{wc.xpReward} XP</span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-[var(--ink)]">{wc.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">{wc.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div>
        <h2 className="mb-3 text-lg font-bold text-[var(--ink)]">
          Badge Collection ({state.unlockedAchievementIds.length}/{ACHIEVEMENTS.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`mv-card p-4 text-center ${
                  unlocked ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/35' : 'opacity-65'
                }`}
              >
                <div
                  className={`mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl ${
                    unlocked
                      ? 'bg-[var(--coral-soft)] text-[var(--coral-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  <Trophy className="h-5 w-5" />
                </div>
                <div className="text-sm font-bold text-[var(--ink)]">{ach.title}</div>
                <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">
                  {ach.description}
                </p>
                <div className="mt-2">
                  <Badge tone={unlocked ? 'sage' : 'neutral'}>
                    {unlocked ? 'Unlocked' : `+${ach.xpBonus} XP`}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Level Ladder & XP Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="mv-card p-5 lg:col-span-6">
          <h3 className="mb-3 text-sm font-bold text-[var(--ink)]">Explorer Ranks</h3>
          <div className="space-y-2">
            {LEVELS.map((l) => (
              <div
                key={l.level}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs ${
                  l.level === levelInfo.level
                    ? 'bg-[var(--accent-soft)] font-bold text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-subtle)]/50 text-[var(--ink-secondary)]'
                }`}
              >
                <span>Lv.{l.level} · {l.title}</span>
                <span>{l.minXp} XP</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mv-card p-5 lg:col-span-6">
          <h3 className="mb-3 text-sm font-bold text-[var(--ink)]">Recent XP Ledger</h3>
          {state.xpTransactions.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              No XP transactions yet — solve a problem or complete a chapter to start your log!
            </p>
          ) : (
            <div className="max-h-[300px] space-y-2 overflow-y-auto">
              {state.xpTransactions.slice(0, 18).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                >
                  <span className="truncate text-[var(--ink)]">{tx.reason}</span>
                  <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-bold text-[var(--sage)]">
                    <Zap className="h-3 w-3" /> +{tx.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
