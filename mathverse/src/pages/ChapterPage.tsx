import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  NotebookPen,
  Swords,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { Badge, Button, Collapsible, DifficultyBadge, MathText } from '../components/ui';

export function ChapterPage() {
  const {
    state,
    navigate,
    completeChapter,
    toggleBookmark,
    createPage,
    updatePage,
  } = useStore();

  const course = state.courses.find((c) => c.id === state.activeCourseId) ?? state.courses[0];
  const chapter =
    course.chapters.find((ch) => ch.id === state.activeChapterId) ?? course.chapters[0];
  const isDone = state.completedChapterIds.includes(chapter.id);

  const chapterProblems = useMemo(
    () =>
      state.problems.filter(
        (p) => p.courseId === course.id && p.chapterNumber === chapter.number
      ),
    [state.problems, course.id, chapter.number]
  );

  // Side-by-side quick notes bound to an actual notebook page
  const [mobileTab, setMobileTab] = useState<'lesson' | 'notes'>('lesson');
  const notePage = useMemo(() => {
    const tag = `${course.id}:${chapter.number}`;
    return state.pages.find((p) => p.chapterRef === tag);
  }, [state.pages, course.id, chapter.number]);

  const [quickNote, setQuickNote] = useState('');

  const handleSaveQuickNote = () => {
    const text = quickNote.trim();
    if (!text) return;
    const tag = `${course.id}:${chapter.number}`;
    if (notePage) {
      updatePage(notePage.id, {
        contentHtml: `${notePage.contentHtml}<p>${text.replace(/</g, '&lt;')}</p>`,
      });
    } else {
      const nbId = state.notebooks[0]?.id;
      if (nbId) {
        const pg = createPage(nbId, `Notes: Ch. ${chapter.number} — ${chapter.title}`, 'Notes');
        updatePage(pg.id, {
          chapterRef: tag,
          contentHtml: `<h2>Ch. ${chapter.number}: ${chapter.title}</h2><p>${text.replace(/</g, '&lt;')}</p>`,
        });
      }
    }
    setQuickNote('');
  };

  const idx = course.chapters.findIndex((c) => c.id === chapter.id);
  const prevChapter = idx > 0 ? course.chapters[idx - 1] : null;
  const nextChapter = idx < course.chapters.length - 1 ? course.chapters[idx + 1] : null;

  return (
    <div className="space-y-6">
      {/* Header & Chapter Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('courses')}>
          <ArrowLeft className="h-4 w-4" /> Back to Courses
        </Button>

        <div className="flex items-center gap-2">
          <select
            className="mv-input !w-auto !py-1.5 text-xs font-semibold"
            value={chapter.id}
            onChange={(e) => navigate('chapter', { courseId: course.id, chapterId: e.target.value })}
          >
            {course.chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Ch. {ch.number}: {ch.title}
              </option>
            ))}
          </select>

          <Button
            variant={isDone ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => completeChapter(chapter.id)}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDone ? 'Completed' : 'Mark Complete (+60 XP)'}
          </Button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('lesson')}
          className={`flex-1 cursor-pointer rounded-[11px] py-2 text-xs font-bold ${
            mobileTab === 'lesson'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]'
          }`}
        >
          Chapter Lesson
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('notes')}
          className={`flex-1 cursor-pointer rounded-[11px] py-2 text-xs font-bold ${
            mobileTab === 'notes'
              ? 'bg-[var(--accent)] text-white'
              : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]'
          }`}
        >
          Personal Notes
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Reading Column */}
        <article className={`space-y-6 lg:col-span-8 ${mobileTab === 'notes' ? 'hidden lg:block' : ''}`}>
          <div className="mv-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lavender">Chapter {chapter.number}</Badge>
              <Badge tone="neutral">{chapter.topic}</Badge>
              <DifficultyBadge difficulty={chapter.difficulty} />
              {chapter.sourceStatus === 'pending-import' && (
                <Badge tone="amber">Awaiting SUMaC problem import</Badge>
              )}
              {chapter.sourceStatus === 'sample-starter' && (
                <Badge tone="midnight">Sample Starter Notes</Badge>
              )}
            </div>

            <h1 className="font-editorial mt-4 text-3xl font-medium tracking-tight text-[var(--ink)] sm:text-[2.4rem]">
              {chapter.title}
            </h1>
            <p className="font-editorial mt-3 text-lg leading-relaxed text-[var(--ink-secondary)]">
              <MathText text={chapter.introduction} />
            </p>

            {/* Objectives */}
            <div className="mt-6 rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Learning Objectives
              </div>
              <ul className="space-y-1.5 text-sm text-[var(--ink)]">
                {chapter.objectives.map((obj, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-bold text-[var(--accent)]">→</span>
                    <MathText text={obj} />
                  </li>
                ))}
              </ul>
            </div>

            {/* Theory Sections */}
            <div className="mt-7 space-y-6">
              {chapter.theorySections.map((sec, i) => (
                <section key={i}>
                  <h2 className="text-xl font-bold tracking-tight text-[var(--ink)]">
                    {sec.heading}
                  </h2>
                  <p className="font-editorial mt-2 text-[1.06rem] leading-[1.8] text-[var(--ink-secondary)]">
                    <MathText text={sec.body} />
                  </p>
                </section>
              ))}
            </div>

            {/* Definitions & Theorems */}
            {chapter.definitionsAndTheorems.length > 0 && (
              <div className="mt-8 space-y-3">
                <h2 className="text-lg font-bold text-[var(--ink)]">Definitions &amp; Theorems</h2>
                {chapter.definitionsAndTheorems.map((blk) => {
                  const isSaved = state.bookmarks.some((b) => b.refId === blk.id);
                  return (
                    <div
                      key={blk.id}
                      className={`rounded-[14px] border p-4 ${
                        blk.kind === 'theorem'
                          ? 'border-[var(--accent)]/35 bg-[var(--accent-soft)]/45'
                          : 'border-[var(--border)] bg-[var(--bg-subtle)]/65'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Badge tone={blk.kind === 'theorem' ? 'lavender' : 'neutral'}>
                            {blk.kind.toUpperCase()}
                          </Badge>
                          <h3 className="mt-1.5 text-[15px] font-bold text-[var(--ink)]">
                            {blk.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              kind: blk.kind === 'definition' ? 'definition' : 'theorem',
                              refId: blk.id,
                              title: blk.title,
                              subtitle: `Ch. ${chapter.number}: ${chapter.title}`,
                              latex: blk.statement,
                              topic: chapter.topic,
                            })
                          }
                          title={isSaved ? 'Remove bookmark' : 'Bookmark for revision'}
                          className={`cursor-pointer rounded-lg p-1.5 transition-colors ${
                            isSaved
                              ? 'bg-[var(--coral-soft)] text-[var(--coral-ink)]'
                              : 'text-[var(--ink-muted)] hover:bg-[var(--surface)]'
                          }`}
                        >
                          <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <p className="font-editorial mt-2 text-[1rem] leading-relaxed text-[var(--ink)]">
                        <MathText text={blk.statement} />
                      </p>
                      {blk.note && (
                        <p className="mt-2 text-xs text-[var(--ink-secondary)]">{blk.note}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Lab Integration */}
            {chapter.labLink && (
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--sage)]/30 bg-[var(--sage-soft)]/45 p-4">
                <div className="flex items-center gap-3">
                  <FlaskConical className="h-5 w-5 text-[var(--sage)]" />
                  <div className="text-sm font-medium text-[var(--ink)]">
                    Experiment with this chapter interactively in the <strong>Math Laboratory</strong>.
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate('lab', { labTab: chapter.labLink })}
                >
                  Open Lab
                </Button>
              </div>
            )}

            {/* Worked Examples */}
            {chapter.workedExamples.length > 0 && (
              <div className="mt-8 space-y-3">
                <h2 className="text-lg font-bold text-[var(--ink)]">Worked Examples</h2>
                {chapter.workedExamples.map((ex) => (
                  <div key={ex.id} className="space-y-2 rounded-[16px] border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                    <div className="text-sm font-bold text-[var(--ink)]">{ex.title}</div>
                    <p className="font-editorial text-[1rem] text-[var(--ink-secondary)]">
                      <MathText text={ex.prompt} />
                    </p>
                    <Collapsible
                      title="Reveal Step-by-Step Solution"
                      badge={<Badge tone="sage">Answer: {ex.answer}</Badge>}
                    >
                      <ol className="space-y-2 list-decimal pl-5">
                        {ex.steps.map((s, i) => (
                          <li key={i}><MathText text={s} /></li>
                        ))}
                      </ol>
                    </Collapsible>
                  </div>
                ))}
              </div>
            )}

            {/* Practice Problems */}
            <div className="mt-8 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[var(--ink)]">
                  Chapter Practice ({chapterProblems.length})
                </h2>
                <Button variant="ghost" size="sm" onClick={() => navigate('arena')}>
                  Full Arena
                </Button>
              </div>

              {chapterProblems.length === 0 ? (
                <div className="rounded-[14px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 p-5 text-sm text-[var(--ink-secondary)]">
                  No problems are loaded for Chapter {chapter.number} yet. Import your SUMaC 100-problem book in{' '}
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="cursor-pointer font-semibold text-[var(--accent-ink)] underline"
                  >
                    Content Manager
                  </button>{' '}
                  to populate this chapter with exact statements.
                </div>
              ) : (
                chapterProblems.map((prob) => {
                  const solved = state.problemProgress[prob.id]?.status === 'solved';
                  return (
                    <div key={prob.id} className="space-y-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--ink-muted)]">
                            Q{prob.questionNumber}
                          </span>
                          <span className="text-sm font-bold text-[var(--ink)]">{prob.title}</span>
                          {solved && <Badge tone="sage">Solved</Badge>}
                        </div>
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </div>
                      <p className="text-sm text-[var(--ink-secondary)]">
                        <MathText text={prob.statement} />
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => navigate('arena', { problemId: prob.id })}
                        >
                          <Swords className="h-3.5 w-3.5" /> Attempt in Arena
                        </Button>
                      </div>
                      {prob.hints[0] && (
                        <Collapsible title="Hint">
                          <MathText text={prob.hints[0]} />
                        </Collapsible>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Revision Summary */}
            {chapter.revisionSummary.length > 0 && (
              <div className="mt-8 rounded-[14px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  Chapter Revision Summary
                </div>
                <ul className="space-y-1.5 text-sm text-[var(--ink-secondary)]">
                  {chapter.revisionSummary.map((line, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-[var(--coral)]">◆</span>
                      <MathText text={line} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[var(--border)] pt-5">
              {prevChapter ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('chapter', { courseId: course.id, chapterId: prevChapter.id })}
                >
                  <ArrowLeft className="h-4 w-4" /> Ch. {prevChapter.number}
                </Button>
              ) : <span />}
              {nextChapter && (
                <Button
                  size="sm"
                  onClick={() => navigate('chapter', { courseId: course.id, chapterId: nextChapter.id })}
                >
                  Next: Ch. {nextChapter.number} <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </article>

        {/* Side-by-Side Personal Notes Panel */}
        <aside className={`lg:col-span-4 ${mobileTab === 'lesson' ? 'hidden lg:block' : ''}`}>
          <div className="mv-card sticky top-[76px] p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
                <NotebookPen className="h-4 w-4 text-[var(--accent)]" />
                Chapter Scratchpad
              </h3>
              <Button variant="ghost" size="sm" onClick={() => navigate('notebook')}>
                Full editor
              </Button>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Notes append directly to your persistent Digital Notebook.
            </p>

            <textarea
              className="mv-input mt-3 min-h-[140px] text-sm"
              placeholder="Write a personal observation, question, or mini-lemma…"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
            />
            <Button
              size="sm"
              className="mt-2.5 w-full"
              disabled={!quickNote.trim()}
              onClick={handleSaveQuickNote}
            >
              Save Note to Notebook
            </Button>

            {notePage && (
              <div className="mt-4 max-h-[280px] overflow-y-auto rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <div className="mb-1.5 font-bold text-[var(--ink)]">{notePage.title}</div>
                <div
                  className="prose-sm"
                  dangerouslySetInnerHTML={{ __html: notePage.contentHtml }}
                />
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
