import { useState } from 'react';
import { FileUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { COURSE_CATEGORIES } from '../data/achievements';
import { Badge, Button, DifficultyBadge } from '../components/ui';
import type { CourseCategory, Difficulty, Problem, ProblemType } from '../types';

export function AdminPage() {
  const {
    state,
    addProblem,
    deleteProblem,
    importProblemsBulk,
    addChapterToCourse,
    updateErrorReportStatus,
    resetAllData,
    notify,
  } = useStore();

  const [tab, setTab] = useState<'importer' | 'problems' | 'chapters' | 'reports'>('importer');

  // Importer state
  const [rawImport, setRawImport] = useState('');
  const [importTopic, setImportTopic] = useState<CourseCategory>('Number Theory');
  const [importChapterNum, setImportChapterNum] = useState(1);
  const [importDifficulty, setImportDifficulty] = useState<Difficulty>('Hard');
  const [preview, setPreview] = useState<Array<Omit<Problem, 'id'>>>([]);

  // Add problem state
  const [pTitle, setPTitle] = useState('');
  const [pStatement, setPStatement] = useState('');
  const [pType, setPType] = useState<ProblemType>('proof');
  const [pTopic, setPTopic] = useState<CourseCategory>('Number Theory');
  const [pDiff, setPDiff] = useState<Difficulty>('Medium');
  const [pChapter, setPChapter] = useState(1);
  const [pAnswer, setPAnswer] = useState('');

  // Add chapter state
  const [cTitle, setCTitle] = useState('');
  const [cTopic, setCTopic] = useState<CourseCategory>('Algebra');
  const [cSummary, setCSummary] = useState('');

  const parseImportText = () => {
    const trimmed = rawImport.trim();
    if (!trimmed) return;

    // 1. Try JSON array first
    if (trimmed.startsWith('[')) {
      try {
        const arr = JSON.parse(trimmed) as Array<Partial<Problem>>;
        const parsed = arr
          .filter((item) => item && typeof item.statement === 'string' && item.statement.trim())
          .map((item, idx) => ({
            courseId: item.courseId || 'sumac-foundations',
            chapterNumber: Number(item.chapterNumber) || importChapterNum,
            questionNumber: Number(item.questionNumber) || idx + 1,
            title: item.title || `SUMaC Problem ${Number(item.questionNumber) || idx + 1}`,
            statement: item.statement!.trim(),
            type: (item.type as ProblemType) || 'proof',
            difficulty: (item.difficulty as Difficulty) || importDifficulty,
            topic: (item.topic as CourseCategory) || importTopic,
            tags: Array.isArray(item.tags) ? item.tags : ['SUMaC', 'imported'],
            options: item.options,
            correctAnswer: item.correctAnswer,
            hints: Array.isArray(item.hints) ? item.hints : [],
            solutionSteps: Array.isArray(item.solutionSteps) ? item.solutionSteps : [],
            solutionStatus: (item.solutionStatus as Problem['solutionStatus']) || 'pending',
            xpReward: Number(item.xpReward) || 60,
          }));
        setPreview(parsed);
        return;
      } catch {
        notify('Invalid JSON', 'Falling back to numbered problem parsing.', 'amber');
      }
    }

    // 2. Parse numbered Markdown / plain text blocks (e.g., "1. Prove that...", "Q2: ...")
    const blocks = trimmed
      .split(/\n(?=(?:Q|Problem\s*)?\d+[\.\):]\s+)/i)
      .map((b) => b.trim())
      .filter(Boolean);

    const parsed: Array<Omit<Problem, 'id'>> = blocks.map((block, idx) => {
      const m = block.match(/^(?:Q|Problem\s*)?(\d+)[\.\):]\s*([\s\S]+)$/i);
      const qNum = m ? Number(m[1]) : idx + 1;
      const statement = m ? m[2].trim() : block;
      return {
        courseId: 'sumac-foundations',
        chapterNumber: importChapterNum,
        questionNumber: qNum,
        title: `SUMaC Ch.${importChapterNum} — Problem ${qNum}`,
        statement,
        type: 'proof',
        difficulty: importDifficulty,
        topic: importTopic,
        tags: ['SUMaC', 'imported'],
        hints: [],
        solutionSteps: [],
        solutionStatus: 'pending',
        xpReward: 75,
      };
    });
    setPreview(parsed);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
            Content Manager &amp; SUMaC Importer
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Import your exact 100-problem SUMaC book without altering statements, manage questions, and review error reports.
          </p>
        </div>

        <Button variant="danger" size="sm" onClick={resetAllData}>
          <RotateCcw className="h-4 w-4" /> Reset Local Data
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['importer', 'SUMaC Book Importer'],
            ['problems', `Problems (${state.problems.length})`],
            ['chapters', 'Add Chapter'],
            ['reports', `Error Reports (${state.errorReports.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-[11px] border px-3.5 py-2 text-xs font-bold transition-all ${
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Importer Tab */}
      {tab === 'importer' && (
        <div className="mv-card space-y-4 p-6">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink)]">
              Lossless Problem Importer (Markdown, Text, or JSON)
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Paste numbered problems (e.g. <code>1. Prove that…</code>) or a JSON array. Imported problems without attached solutions are honestly marked <strong>pending</strong> rather than inventing answers.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Target Chapter #</label>
              <input
                type="number"
                min={1}
                max={20}
                className="mv-input"
                value={importChapterNum}
                onChange={(e) => setImportChapterNum(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Default Topic</label>
              <select className="mv-input" value={importTopic} onChange={(e) => setImportTopic(e.target.value as CourseCategory)}>
                {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Default Difficulty</label>
              <select className="mv-input" value={importDifficulty} onChange={(e) => setImportDifficulty(e.target.value as Difficulty)}>
                {(['Easy', 'Medium', 'Hard', 'Olympiad'] as const).map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <textarea
            className="mv-input font-mono-math min-h-[200px] text-xs"
            placeholder={`Paste numbered statements or JSON array here:\n\n1. Prove that for every integer n, n^3 - n is divisible by 6.\n2. Find all positive integers k such that...`}
            value={rawImport}
            onChange={(e) => setRawImport(e.target.value)}
          />

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={parseImportText} disabled={!rawImport.trim()}>
              <FileUp className="h-4 w-4" /> Preview Parsed Problems
            </Button>
            {preview.length > 0 && (
              <Button
                variant="coral"
                onClick={() => {
                  importProblemsBulk(preview);
                  setPreview([]);
                  setRawImport('');
                }}
              >
                Import {preview.length} Exact Problem{preview.length === 1 ? '' : 's'}
              </Button>
            )}
          </div>

          {preview.length > 0 && (
            <div className="max-h-[280px] space-y-2 overflow-y-auto rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
              <div className="text-xs font-bold text-[var(--ink)]">
                Preview ({preview.length} parsed — solutions marked pending unless provided in JSON):
              </div>
              {preview.map((p, idx) => (
                <div key={idx} className="rounded-lg bg-[var(--surface)] p-3 text-xs">
                  <div className="font-bold text-[var(--ink)]">
                    Ch.{p.chapterNumber} Q{p.questionNumber} · {p.title}
                  </div>
                  <div className="mt-1 text-[var(--ink-secondary)]">{p.statement}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Problems CRUD Tab */}
      {tab === 'problems' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            {state.problems.map((p) => (
              <div key={p.id} className="mv-card flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                      Ch.{p.chapterNumber} Q{p.questionNumber}
                    </span>
                    <DifficultyBadge difficulty={p.difficulty} />
                    <Badge tone={p.solutionStatus === 'verified' ? 'sage' : 'amber'}>
                      {p.solutionStatus}
                    </Badge>
                    {p.isSampleStarter && <Badge tone="midnight">sample starter</Badge>}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[var(--ink)]">{p.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">{p.statement}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteProblem(p.id)}
                  className="cursor-pointer rounded p-1.5 text-[var(--ink-muted)] hover:text-[var(--coral)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="mv-card space-y-3 p-5 lg:col-span-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
              <Plus className="h-4 w-4 text-[var(--accent)]" /> Add Single Problem
            </h3>
            <input className="mv-input" placeholder="Title" value={pTitle} onChange={(e) => setPTitle(e.target.value)} />
            <textarea className="mv-input min-h-[100px]" placeholder="Statement (supports $LaTeX$)" value={pStatement} onChange={(e) => setPStatement(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <select className="mv-input" value={pType} onChange={(e) => setPType(e.target.value as ProblemType)}>
                <option value="proof">Proof</option>
                <option value="numeric">Numeric</option>
                <option value="algebraic">Algebraic</option>
                <option value="true_false">True / False</option>
                <option value="investigation">Investigation</option>
              </select>
              <select className="mv-input" value={pDiff} onChange={(e) => setPDiff(e.target.value as Difficulty)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Olympiad">Olympiad</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select className="mv-input" value={pTopic} onChange={(e) => setPTopic(e.target.value as CourseCategory)}>
                {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" min={1} className="mv-input" value={pChapter} onChange={(e) => setPChapter(Math.max(1, Number(e.target.value) || 1))} placeholder="Ch #" />
            </div>
            <input className="mv-input" placeholder="Answer (optional for proofs)" value={pAnswer} onChange={(e) => setPAnswer(e.target.value)} />
            <Button
              className="w-full"
              disabled={!pTitle.trim() || !pStatement.trim()}
              onClick={() => {
                addProblem({
                  courseId: 'sumac-foundations',
                  chapterNumber: pChapter,
                  questionNumber: state.problems.length + 1,
                  title: pTitle.trim(),
                  statement: pStatement.trim(),
                  type: pType,
                  difficulty: pDiff,
                  topic: pTopic,
                  tags: [pTopic.toLowerCase()],
                  correctAnswer: pAnswer.trim() || undefined,
                  hints: [],
                  solutionSteps: [],
                  solutionStatus: 'pending',
                  xpReward: 60,
                });
                setPTitle('');
                setPStatement('');
                setPAnswer('');
              }}
            >
              Add Problem
            </Button>
          </div>
        </div>
      )}

      {/* Chapters Tab */}
      {tab === 'chapters' && (
        <div className="mv-card max-w-xl space-y-3 p-6">
          <h2 className="text-lg font-bold text-[var(--ink)]">Add Chapter to SUMaC Course</h2>
          <input className="mv-input" placeholder="Chapter Title" value={cTitle} onChange={(e) => setCTitle(e.target.value)} />
          <select className="mv-input" value={cTopic} onChange={(e) => setCTopic(e.target.value as CourseCategory)}>
            {COURSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <textarea className="mv-input min-h-[90px]" placeholder="Short chapter summary…" value={cSummary} onChange={(e) => setCSummary(e.target.value)} />
          <Button
            disabled={!cTitle.trim()}
            onClick={() => {
              addChapterToCourse('sumac-foundations', cTitle.trim(), cTopic, cSummary.trim() || 'Added via Content Manager.');
              setCTitle('');
              setCSummary('');
            }}
          >
            Create Chapter
          </Button>
        </div>
      )}

      {/* Error Reports Tab */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {state.errorReports.length === 0 ? (
            <div className="mv-card p-6 text-sm text-[var(--ink-secondary)]">
              No error reports submitted yet. Reports filed from the Problem Arena appear here.
            </div>
          ) : (
            state.errorReports.map((r) => (
              <div key={r.id} className="mv-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--ink)]">{r.problemTitle}</span>
                    <Badge tone={r.status === 'resolved' ? 'sage' : r.status === 'reviewed' ? 'amber' : 'coral'}>
                      {r.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">{r.message}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => updateErrorReportStatus(r.id, 'reviewed')}>
                    Mark Reviewed
                  </Button>
                  <Button size="sm" onClick={() => updateErrorReportStatus(r.id, 'resolved')}>
                    Resolve
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
