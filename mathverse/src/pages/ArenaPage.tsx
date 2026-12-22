import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Flag,
  Lightbulb,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { checkAlgebraicEquivalence } from '../lib/math';
import { Badge, Button, Collapsible, DifficultyBadge, MathText, Modal } from '../components/ui';
import type { Difficulty } from '../types';

export function ArenaPage() {
  const {
    state,
    navigate,
    recordProblemAttempt,
    saveProofDraft,
    revealHint,
    toggleMarkForLater,
    addMistake,
    addErrorReport,
    notify,
  } = useStore();

  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'saved'>('all');
  const [selectedId, setSelectedId] = useState<string>(state.activeProblemId || state.problems[0]?.id);

  const filtered = useMemo(() => {
    return state.problems.filter((p) => {
      const prog = state.problemProgress[p.id];
      const matchDiff = diffFilter === 'All' || p.difficulty === diffFilter;
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'unsolved' && prog?.status !== 'solved') ||
        (statusFilter === 'saved' && Boolean(prog?.markedForLater));
      return matchDiff && matchStatus;
    });
  }, [state.problems, state.problemProgress, diffFilter, statusFilter]);

  const problem =
    state.problems.find((p) => p.id === selectedId) ?? filtered[0] ?? state.problems[0];
  const progress = problem ? state.problemProgress[problem.id] : undefined;

  const [answerInput, setAnswerInput] = useState('');
  const [proofDraft, setProofDraft] = useState(progress?.proofDraft ?? '');
  const [feedback, setFeedback] = useState<{ kind: 'idle' | 'ok' | 'bad' | 'info'; message: string }>({
    kind: 'idle',
    message: '',
  });
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');

  const selectProblem = (id: string) => {
    setSelectedId(id);
    setAnswerInput('');
    setProofDraft(state.problemProgress[id]?.proofDraft ?? '');
    setFeedback({ kind: 'idle', message: '' });
  };

  if (!problem) return null;

  const hintsShown = progress?.hintsRevealed ?? 0;

  const handleCheckAnswer = () => {
    const raw = answerInput.trim();
    if (!raw) return;

    if (problem.type === 'mcq' || problem.type === 'true_false') {
      const ok = raw.toLowerCase() === (problem.correctAnswer ?? '').trim().toLowerCase();
      recordProblemAttempt(problem.id, ok, raw);
      setFeedback({
        kind: ok ? 'ok' : 'bad',
        message: ok
          ? `Correct! Great reasoning.`
          : `Not quite yet. Try revealing a hint before checking the solution.`,
      });
      return;
    }

    if (problem.type === 'numeric') {
      const numStudent = Number(raw.replace(/,/g, ''));
      const numTarget = Number((problem.correctAnswer ?? '').replace(/,/g, ''));
      const tol = problem.tolerance ?? 1e-4;
      const ok = Number.isFinite(numStudent) && Number.isFinite(numTarget) && Math.abs(numStudent - numTarget) <= tol;
      recordProblemAttempt(problem.id, ok, raw);
      setFeedback({
        kind: ok ? 'ok' : 'bad',
        message: ok
          ? `Exact match! (${problem.correctAnswer})`
          : `That doesn’t match yet. Double-check arithmetic or peek at a hint.`,
      });
      return;
    }

    if (problem.type === 'algebraic') {
      const res = checkAlgebraicEquivalence(raw, problem.correctAnswer ?? '');
      if (res.error) {
        setFeedback({ kind: 'bad', message: `Could not parse expression: ${res.error}` });
        return;
      }
      recordProblemAttempt(problem.id, res.valid, raw);
      setFeedback({
        kind: res.valid ? 'ok' : 'bad',
        message: res.valid
          ? `Algebraically equivalent! Verified numerically across multiple test points.`
          : `Not equivalent across test inputs. Check signs and terms.`,
      });
    }
  };

  const handleSaveProof = () => {
    saveProofDraft(problem.id, proofDraft);
    setFeedback({
      kind: 'info',
      message:
        'Proof draft saved. Because valid proofs can differ in wording, MathVerse never auto-fails your reasoning — use AI Mentor “Check my reasoning” for logical step feedback.',
    });
  };

  const handleSendMistake = () => {
    addMistake({
      problemId: problem.id,
      title: problem.title,
      topic: problem.topic,
      whatWentWrong: `Attempted "${answerInput || 'proof draft'}" and wanted to review edge cases.`,
      correctInsight: problem.solutionSteps?.[0] ?? 'Review the key theorem for this chapter.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
            Problem-Solving Arena
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Practice numeric, algebraic, multiple-choice, proof-writing, and investigation challenges.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="mv-input !w-auto !py-1.5 text-xs font-semibold"
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as Difficulty | 'All')}
          >
            <option value="All">All difficulties</option>
            {(['Easy', 'Medium', 'Hard', 'Olympiad'] as const).map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select
            className="mv-input !w-auto !py-1.5 text-xs font-semibold"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unsolved' | 'saved')}
          >
            <option value="all">All problems</option>
            <option value="unsolved">Unsolved only</option>
            <option value="saved">Marked for later</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Problem List */}
        <div className="space-y-2 lg:col-span-4">
          {filtered.map((p) => {
            const prog = state.problemProgress[p.id];
            const active = p.id === problem.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProblem(p.id)}
                className={`w-full cursor-pointer rounded-[14px] border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]/50'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                    Ch.{p.chapterNumber} · Q{p.questionNumber} · {p.type.replace('_', ' ').toUpperCase()}
                  </span>
                  {prog?.status === 'solved' && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--sage)]" />
                  )}
                </div>
                <div className="mt-1 text-sm font-bold text-[var(--ink)]">{p.title}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <DifficultyBadge difficulty={p.difficulty} />
                  <span className="text-[11px] text-[var(--ink-muted)]">+{p.xpReward} XP</span>
                  {prog?.markedForLater && <Badge tone="coral">Saved</Badge>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Problem Workspace */}
        <div className="space-y-4 lg:col-span-8">
          <div className="mv-card p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lavender">{problem.topic}</Badge>
                <DifficultyBadge difficulty={problem.difficulty} />
                <Badge tone="neutral">+{problem.xpReward} XP</Badge>
                {problem.isSampleStarter && (
                  <Badge tone="midnight">Sample starter</Badge>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleMarkForLater(problem.id)}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={progress?.markedForLater ? 'currentColor' : 'none'}
                  />
                  {progress?.markedForLater ? 'Saved' : 'Later'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                  <Flag className="h-4 w-4" /> Report
                </Button>
              </div>
            </div>

            <h2 className="font-editorial mt-4 text-2xl font-medium text-[var(--ink)] sm:text-[1.75rem]">
              {problem.title}
            </h2>
            <p className="font-editorial mt-3 text-[1.1rem] leading-relaxed text-[var(--ink)]">
              <MathText text={problem.statement} />
            </p>

            {/* Interactive Answer Input by Question Type */}
            <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-5">
              {problem.type === 'mcq' && problem.options && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {problem.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswerInput(opt)}
                      className={`cursor-pointer rounded-[12px] border px-4 py-3 text-left text-sm font-medium transition-all ${
                        answerInput === opt
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border)] bg-[var(--bg-subtle)]/50 text-[var(--ink)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <MathText text={opt} />
                    </button>
                  ))}
                </div>
              )}

              {problem.type === 'true_false' && (
                <div className="flex gap-3">
                  {['True', 'False'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAnswerInput(val)}
                      className={`flex-1 cursor-pointer rounded-[12px] border py-3 text-sm font-bold transition-all ${
                        answerInput === val
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink)]'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              )}

              {(problem.type === 'numeric' || problem.type === 'algebraic') && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    {problem.type === 'numeric' ? 'Your Numeric Answer' : 'Your Algebraic Expression (in x)'}
                  </label>
                  <input
                    className={`mv-input ${problem.type === 'algebraic' ? 'font-mono-math' : ''}`}
                    placeholder={problem.type === 'numeric' ? 'Enter a number…' : 'e.g. (x-3)(x+3)'}
                    value={answerInput}
                    onChange={(e) => setAnswerInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheckAnswer()}
                  />
                </div>
              )}

              {(problem.type === 'numeric' ||
                problem.type === 'algebraic' ||
                problem.type === 'mcq' ||
                problem.type === 'true_false') && (
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleCheckAnswer} disabled={!answerInput.trim()}>
                    Submit Answer
                  </Button>
                  <Button variant="secondary" onClick={handleSendMistake}>
                    Log to Mistake Journal
                  </Button>
                </div>
              )}

              {/* Proof-Writing Workspace (always available for proofs & investigations, optional otherwise) */}
              <div className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)]/55 p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                    {problem.type === 'proof' || problem.type === 'investigation'
                      ? 'Proof / Investigation Workspace (supports $LaTeX$)'
                      : 'Scratchpad & Reasoning Space'}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => navigate('mentor')}>
                    <Sparkles className="h-3.5 w-3.5 text-[var(--coral)]" /> Ask AI Mentor
                  </Button>
                </div>
                <textarea
                  className="mv-input font-editorial min-h-[130px] text-[1rem]"
                  placeholder="Write your logical argument step by step. Use $...$ for inline LaTeX, e.g. $N = p_1 p_2 \cdots p_n + 1$."
                  value={proofDraft}
                  onChange={(e) => setProofDraft(e.target.value)}
                />
                {proofDraft.includes('$') && (
                  <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--ink)]">
                    <div className="mb-1 text-[10px] font-bold uppercase text-[var(--ink-muted)]">Live Math Preview</div>
                    <MathText text={proofDraft} />
                  </div>
                )}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={handleSaveProof} disabled={!proofDraft.trim()}>
                    Save Proof Draft
                  </Button>
                  {(problem.type === 'proof' || problem.type === 'investigation') && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        saveProofDraft(problem.id, proofDraft);
                        recordProblemAttempt(problem.id, true, 'proof-submitted');
                        setFeedback({
                          kind: 'ok',
                          message:
                            'Self-assessed as completed! Compare your argument carefully with the solution notes or ask AI Mentor to review gaps.',
                        });
                      }}
                      disabled={proofDraft.trim().length < 20}
                    >
                      Mark Proof Complete
                    </Button>
                  )}
                </div>
              </div>

              {/* Feedback Banner */}
              {feedback.kind !== 'idle' && (
                <div
                  className={`flex items-start gap-2.5 rounded-[12px] border p-3.5 text-sm ${
                    feedback.kind === 'ok'
                      ? 'border-[var(--sage)]/35 bg-[var(--sage-soft)] text-[var(--sage)]'
                      : feedback.kind === 'bad'
                      ? 'border-[var(--coral)]/35 bg-[var(--coral-soft)] text-[var(--coral-ink)]'
                      : 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  }`}
                >
                  {feedback.kind === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : feedback.kind === 'bad' ? (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span className="font-medium">{feedback.message}</span>
                </div>
              )}

              {/* Hint Ladder */}
              {problem.hints.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--amber)]" /> Hints ({hintsShown}/{problem.hints.length})
                    </span>
                    {hintsShown < problem.hints.length && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => revealHint(problem.id, hintsShown + 1)}
                      >
                        Reveal Hint {hintsShown + 1}
                      </Button>
                    )}
                  </div>
                  {problem.hints.slice(0, hintsShown).map((h, i) => (
                    <div
                      key={i}
                      className="rounded-[12px] border border-[var(--amber)]/30 bg-[var(--amber-soft)]/50 px-4 py-2.5 text-sm text-[var(--ink)]"
                    >
                      <strong className="mr-1.5">Hint {i + 1}:</strong>
                      <MathText text={h} />
                    </div>
                  ))}
                </div>
              )}

              {/* Collapsible Solution & Common Mistakes */}
              <Collapsible
                title="Step-by-Step Solution"
                badge={
                  <Badge
                    tone={
                      problem.solutionStatus === 'verified'
                        ? 'sage'
                        : problem.solutionStatus === 'draft-review'
                        ? 'amber'
                        : 'neutral'
                    }
                  >
                    {problem.solutionStatus === 'verified'
                      ? 'Verified'
                      : problem.solutionStatus === 'draft-review'
                      ? 'Draft — review'
                      : 'Pending content'}
                  </Badge>
                }
              >
                {problem.solutionSteps && problem.solutionSteps.length > 0 ? (
                  <ol className="list-decimal space-y-2 pl-5">
                    {problem.solutionSteps.map((s, idx) => (
                      <li key={idx}><MathText text={s} /></li>
                    ))}
                  </ol>
                ) : (
                  <p>
                    No official verified solution is attached yet. This prevents unverified claims — add a solution later inside Content Manager.
                  </p>
                )}

                {problem.commonMistakes && problem.commonMistakes.length > 0 && (
                  <div className="mt-4 rounded-lg border border-[var(--coral)]/25 bg-[var(--coral-soft)]/50 p-3 text-xs text-[var(--coral-ink)]">
                    <strong>Common mistake:</strong>{' '}
                    <MathText text={problem.commonMistakes[0]} />
                  </div>
                )}
              </Collapsible>
            </div>
          </div>
        </div>
      </div>

      {/* Report Error Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report an Error"
        subtitle={`Flag an issue with "${problem.title}" for Content Manager review.`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <textarea
            className="mv-input min-h-[110px]"
            placeholder="Describe any typo, notation issue, or alternative valid answer…"
            value={reportText}
            onChange={(e) => setReportText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!reportText.trim()) return;
                addErrorReport(problem.id, problem.title, reportText.trim());
                setReportText('');
                setReportOpen(false);
                notify('Thank you', 'Report saved in Content Manager.', 'sage');
              }}
            >
              Submit Report
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
