import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Clock,
  Plus,
  RotateCw,
  Sigma,
  Trash2,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useStore } from '../lib/store';
import { COURSE_CATEGORIES } from '../data/achievements';
import { renderLatex } from '../lib/katex';
import { Badge, Button, EmptyState, MathText } from '../components/ui';
import type { CourseCategory } from '../types';

type Tab = 'formulas' | 'bookmarks' | 'mistakes' | 'flashcards' | 'timed';

export function RevisionPage() {
  const {
    state,
    addFormula,
    deleteFormula,
    toggleBookmark,
    addMistake,
    deleteMistake,
    addFlashcard,
    reviewFlashcard,
    deleteFlashcard,
    recordProblemAttempt,
  } = useStore();

  const [tab, setTab] = useState<Tab>('flashcards');

  // Formula form
  const [fTitle, setFTitle] = useState('');
  const [fLatex, setFLatex] = useState('');
  const [fTopic, setFTopic] = useState<CourseCategory>('Number Theory');
  const [fNote, setFNote] = useState('');

  // Mistake form
  const [mTitle, setMTitle] = useState('');
  const [mTopic, setMTopic] = useState<CourseCategory>('Algebra');
  const [mWrong, setMWrong] = useState('');
  const [mRight, setMRight] = useState('');

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newFcTopic, setNewFcTopic] = useState<CourseCategory>('Number Theory');

  // Timed Practice Test state
  const testProblems = useMemo(
    () =>
      state.problems.filter(
        (p) => p.type === 'numeric' || p.type === 'mcq' || p.type === 'true_false'
      ).slice(0, 5),
    [state.problems]
  );
  const [testRunning, setTestRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    if (!testRunning) return;
    if (secondsLeft <= 0) {
      finishTest();
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [testRunning, secondsLeft]);

  const finishTest = () => {
    let score = 0;
    testProblems.forEach((p) => {
      const student = (testAnswers[p.id] ?? '').trim().toLowerCase();
      const target = (p.correctAnswer ?? '').trim().toLowerCase();
      const ok = Boolean(student) && student === target;
      if (ok) score++;
      if (student) recordProblemAttempt(p.id, ok, testAnswers[p.id]);
    });
    setTestResult({ score, total: testProblems.length });
    setTestRunning(false);
  };

  // Topic performance chart from real problem progress
  const topicData = useMemo(() => {
    const map = new Map<string, { topic: string; solved: number; total: number }>();
    state.problems.forEach((p) => {
      const short = p.topic.split(' ')[0];
      const entry = map.get(short) ?? { topic: short, solved: 0, total: 0 };
      entry.total++;
      if (state.problemProgress[p.id]?.status === 'solved') entry.solved++;
      map.set(short, entry);
    });
    return Array.from(map.values()).map((e) => ({
      topic: e.topic,
      pct: e.total > 0 ? Math.round((e.solved / e.total) * 100) : 0,
      solved: e.solved,
      total: e.total,
    }));
  }, [state.problems, state.problemProgress]);

  const activeCard = state.flashcards[cardIdx % Math.max(state.flashcards.length, 1)];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
          Revision Centre
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Saved formulas, bookmarked theorems, mistake journal, spaced-repetition flashcards, and timed drills.
        </p>
      </div>

      {/* Topic Mastery Chart */}
      <div className="mv-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">Topic Mastery Breakdown</h2>
            <p className="text-xs text-[var(--ink-muted)]">Percentage of loaded problems solved per domain</p>
          </div>
          <Badge tone="neutral">{Object.values(state.problemProgress).filter((p) => p.status === 'solved').length} solved total</Badge>
        </div>
        <div className="h-[170px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topicData}>
              <XAxis dataKey="topic" stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: 'var(--ink)',
                }}
              />
              <Bar dataKey="pct" name="% solved" fill="var(--sage)" radius={[8, 8, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['flashcards', `Flashcards (${state.flashcards.length})`],
            ['formulas', `Formulas (${state.formulas.length})`],
            ['bookmarks', `Bookmarks (${state.bookmarks.length})`],
            ['mistakes', `Mistake Journal (${state.mistakes.length})`],
            ['timed', 'Timed Practice Test'],
          ] as Array<[Tab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-[11px] border px-3.5 py-2 text-xs font-bold transition-all ${
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Flashcards Tab */}
      {tab === 'flashcards' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {activeCard ? (
              <div className="mv-card p-6">
                <div className="flex items-center justify-between">
                  <Badge tone="lavender">{activeCard.topic}</Badge>
                  <span className="text-xs text-[var(--ink-muted)]">
                    Card {(cardIdx % state.flashcards.length) + 1} of {state.flashcards.length} · interval {activeCard.intervalDays}d
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="mt-4 flex min-h-[200px] w-full cursor-pointer flex-col items-center justify-center rounded-[18px] border border-[var(--border)] bg-[var(--bg-subtle)] p-6 text-center transition-all hover:border-[var(--accent)]"
                >
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)]">
                    {flipped ? 'Answer' : 'Prompt — click to flip'}
                  </div>
                  <div className="font-editorial text-xl text-[var(--ink)]">
                    <MathText text={flipped ? activeCard.back : activeCard.front} />
                  </div>
                </button>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setFlipped((f) => !f)}>
                    <RotateCw className="h-4 w-4" /> Flip
                  </Button>
                  <div className="flex gap-2">
                    {(['again', 'good', 'easy'] as const).map((q) => (
                      <Button
                        key={q}
                        size="sm"
                        variant={q === 'again' ? 'danger' : q === 'easy' ? 'primary' : 'secondary'}
                        onClick={() => {
                          reviewFlashcard(activeCard.id, q);
                          setFlipped(false);
                          setCardIdx((i) => i + 1);
                        }}
                      >
                        {q === 'again' ? 'Again' : q === 'good' ? 'Good' : 'Easy'}
                      </Button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Delete flashcard"
                    onClick={() => deleteFlashcard(activeCard.id)}
                    className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-[var(--coral)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState icon={<BookMarked className="h-5 w-5" />} title="No flashcards" description="Create your first flashcard using the form." />
            )}
          </div>

          <div className="mv-card space-y-3 p-5 lg:col-span-5">
            <h3 className="text-sm font-bold text-[var(--ink)]">Add Flashcard</h3>
            <select
              className="mv-input"
              value={newFcTopic}
              onChange={(e) => setNewFcTopic(e.target.value as CourseCategory)}
            >
              {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <textarea
              className="mv-input min-h-[75px]"
              placeholder="Front prompt (supports $LaTeX$)…"
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
            />
            <textarea
              className="mv-input min-h-[75px]"
              placeholder="Back answer…"
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
            />
            <Button
              className="w-full"
              disabled={!newFront.trim() || !newBack.trim()}
              onClick={() => {
                addFlashcard(newFront.trim(), newBack.trim(), newFcTopic);
                setNewFront('');
                setNewBack('');
              }}
            >
              <Plus className="h-4 w-4" /> Save Card
            </Button>
          </div>
        </div>
      )}

      {/* Formulas Tab */}
      {tab === 'formulas' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {state.formulas.map((f) => (
              <div key={f.id} className="mv-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone="lavender">{f.topic}</Badge>
                    <h3 className="mt-1.5 text-sm font-bold text-[var(--ink)]">{f.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteFormula(f.id)}
                    className="cursor-pointer rounded p-1 text-[var(--ink-muted)] hover:text-[var(--coral)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div
                  className="mt-3 overflow-x-auto rounded-[10px] bg-[var(--bg-subtle)] p-3 text-center"
                  dangerouslySetInnerHTML={{ __html: renderLatex(f.latex, false) }}
                />
                {f.note && <p className="mt-2 text-xs text-[var(--ink-secondary)]">{f.note}</p>}
              </div>
            ))}
          </div>

          <div className="mv-card space-y-3 p-5 lg:col-span-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Sigma className="h-4 w-4 text-[var(--accent)]" /> Save New Formula
            </h3>
            <input className="mv-input" placeholder="Title (e.g. Quadratic Formula)" value={fTitle} onChange={(e) => setFTitle(e.target.value)} />
            <input className="mv-input font-mono-math" placeholder="LaTeX e.g. x = \frac{-b \pm \sqrt{\Delta}}{2a}" value={fLatex} onChange={(e) => setFLatex(e.target.value)} />
            <select className="mv-input" value={fTopic} onChange={(e) => setFTopic(e.target.value as CourseCategory)}>
              {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input className="mv-input" placeholder="Short reminder note…" value={fNote} onChange={(e) => setFNote(e.target.value)} />
            <Button
              className="w-full"
              disabled={!fTitle.trim() || !fLatex.trim()}
              onClick={() => {
                addFormula({ title: fTitle.trim(), latex: fLatex.trim(), topic: fTopic, note: fNote.trim() });
                setFTitle('');
                setFLatex('');
                setFNote('');
              }}
            >
              Save Formula
            </Button>
          </div>
        </div>
      )}

      {/* Bookmarks Tab */}
      {tab === 'bookmarks' && (
        state.bookmarks.length === 0 ? (
          <EmptyState
            icon={<BookMarked className="h-5 w-5" />}
            title="No bookmarked theorems yet"
            description="Click the bookmark icon on any definition or theorem inside a chapter to collect it here."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {state.bookmarks.map((b) => (
              <div key={b.id} className="mv-card p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone="coral">{b.kind}</Badge>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--ink)]">{b.title}</h3>
                    <p className="text-xs text-[var(--ink-muted)]">{b.subtitle}</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => toggleBookmark(b)}>
                    Remove
                  </Button>
                </div>
                {b.latex && (
                  <div className="mt-3 rounded-[10px] bg-[var(--bg-subtle)] p-3 text-sm text-[var(--ink)]">
                    <MathText text={b.latex} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Mistake Journal Tab */}
      {tab === 'mistakes' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {state.mistakes.length === 0 ? (
              <EmptyState
                icon={<BookMarked className="h-5 w-5" />}
                title="Mistake journal is clear"
                description="Log tricky slips or missed hypotheses here — reviewing them is the fastest way to level up."
              />
            ) : (
              state.mistakes.map((m) => (
                <div key={m.id} className="mv-card p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <Badge tone="amber">{m.topic}</Badge>
                      <h3 className="mt-1.5 text-sm font-bold text-[var(--ink)]">{m.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteMistake(m.id)}
                      className="cursor-pointer rounded p-1 text-[var(--ink-muted)] hover:text-[var(--coral)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[var(--coral-ink)]"><strong>Slip:</strong> {m.whatWentWrong}</p>
                  <p className="mt-1 text-xs text-[var(--sage)]"><strong>Key insight:</strong> <MathText text={m.correctInsight} /></p>
                </div>
              ))
            )}
          </div>

          <div className="mv-card space-y-3 p-5 lg:col-span-5">
            <h3 className="text-sm font-bold text-[var(--ink)]">Log a Mistake</h3>
            <input className="mv-input" placeholder="Problem or concept title…" value={mTitle} onChange={(e) => setMTitle(e.target.value)} />
            <select className="mv-input" value={mTopic} onChange={(e) => setMTopic(e.target.value as CourseCategory)}>
              {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <textarea className="mv-input min-h-[70px]" placeholder="What went wrong?" value={mWrong} onChange={(e) => setMWrong(e.target.value)} />
            <textarea className="mv-input min-h-[70px]" placeholder="What insight fixes it?" value={mRight} onChange={(e) => setMRight(e.target.value)} />
            <Button
              className="w-full"
              disabled={!mTitle.trim() || !mRight.trim()}
              onClick={() => {
                addMistake({ title: mTitle.trim(), topic: mTopic, whatWentWrong: mWrong.trim(), correctInsight: mRight.trim() });
                setMTitle('');
                setMWrong('');
                setMRight('');
              }}
            >
              Add Entry
            </Button>
          </div>
        </div>
      )}

      {/* Timed Practice Test Tab */}
      {tab === 'timed' && (
        <div className="mv-card space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--ink)]">5-Minute Sprint Drill</h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                {testProblems.length} quick problems pulled from your Arena bank.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={secondsLeft < 60 ? 'coral' : 'lavender'}>
                <Clock className="h-3.5 w-3.5" />
                {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
              </Badge>
              {!testRunning ? (
                <Button
                  size="sm"
                  onClick={() => {
                    setTestAnswers({});
                    setTestResult(null);
                    setSecondsLeft(300);
                    setTestRunning(true);
                  }}
                >
                  Start Drill
                </Button>
              ) : (
                <Button size="sm" variant="coral" onClick={finishTest}>
                  Submit Test
                </Button>
              )}
            </div>
          </div>

          {testResult && (
            <div className="rounded-[14px] border border-[var(--sage)]/40 bg-[var(--sage-soft)] p-4 text-sm font-bold text-[var(--sage)]">
              You scored {testResult.score} / {testResult.total}! Attempts have been logged to your Arena progress.
            </div>
          )}

          {testRunning && (
            <div className="space-y-4">
              {testProblems.map((p, idx) => (
                <div key={p.id} className="rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)]/50 p-4">
                  <div className="text-xs font-bold text-[var(--ink-muted)]">Question {idx + 1} · {p.topic}</div>
                  <p className="mt-1 text-sm text-[var(--ink)]"><MathText text={p.statement} /></p>
                  {p.type === 'mcq' && p.options ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {p.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setTestAnswers((a) => ({ ...a, [p.id]: opt }))}
                          className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                            testAnswers[p.id] === opt
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-[var(--surface)]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : p.type === 'true_false' ? (
                    <div className="mt-3 flex gap-2">
                      {['True', 'False'].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setTestAnswers((a) => ({ ...a, [p.id]: v }))}
                          className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs font-bold ${
                            testAnswers[p.id] === v
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--border)] bg-[var(--surface)]'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      className="mv-input mt-3 max-w-[200px]"
                      placeholder="Numeric answer"
                      value={testAnswers[p.id] ?? ''}
                      onChange={(e) => setTestAnswers((a) => ({ ...a, [p.id]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
