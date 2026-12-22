import { useMemo, useState } from 'react';
import {
  Check,
  FilePlus2,
  FolderPlus,
  Pin,
  Printer,
  Search,
  Sigma,
  Trash2,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { COURSE_CATEGORIES } from '../data/achievements';
import { Badge, Button, EmptyState, Modal } from '../components/ui';
import { MathNotebookEditor } from '../components/notebook/MathNotebookEditor';
import { renderLatex } from '../lib/katex';
import type { CourseCategory, Notebook, NotebookPage } from '../types';

const PAGE_CATEGORIES: NotebookPage['category'][] = [
  'Notes',
  'Formula Sheet',
  'Theorem Log',
  'Mistake Journal',
  'Proof Scratchpad',
];

export function NotebookPage() {
  const {
    state,
    createNotebook,
    deleteNotebook,
    createPage,
    updatePage,
    deletePage,
    setActiveNotebook,
    setActivePage,
    addFormula,
    notify,
  } = useStore();

  const [search, setSearch] = useState('');
  const [nbModalOpen, setNbModalOpen] = useState(false);
  const [newNbTitle, setNewNbTitle] = useState('');
  const [newNbSubject, setNewNbSubject] = useState<CourseCategory | 'General'>('Number Theory');
  const [newNbColor, setNewNbColor] = useState<Notebook['color']>('lavender');
  const [newNbDesc, setNewNbDesc] = useState('');
  const [saveLabel, setSaveLabel] = useState('Saved');
  const [showFormulas, setShowFormulas] = useState(false);

  const activeNotebook =
    state.notebooks.find((n) => n.id === state.activeNotebookId) ?? state.notebooks[0];

  const visiblePages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.pages
      .filter((p) => (q ? true : p.notebookId === activeNotebook?.id))
      .filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.contentHtml.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  }, [state.pages, activeNotebook?.id, search]);

  const activePage =
    state.pages.find((p) => p.id === state.activePageId) ?? visiblePages[0] ?? null;

  const handleCreateNotebook = () => {
    if (!newNbTitle.trim()) return;
    const nb = createNotebook({
      title: newNbTitle.trim(),
      subject: newNbSubject,
      color: newNbColor,
      description: newNbDesc.trim() || 'Personal math notes and derivations.',
    });
    createPage(nb.id, `${nb.title} — Page 1`, 'Notes');
    setNewNbTitle('');
    setNewNbDesc('');
    setNbModalOpen(false);
  };

  const handleContentChange = (html: string) => {
    if (!activePage) return;
    setSaveLabel('Saving…');
    updatePage(activePage.id, { contentHtml: html });
    window.setTimeout(() => setSaveLabel('Saved'), 250);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
            Smart Digital Notebook
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Full rich-text &amp; live LaTeX workspace with autosave, formula bank, and PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowFormulas((v) => !v)}>
            <Sigma className="h-4 w-4" /> Formula Bank ({state.formulas.length})
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Export PDF
          </Button>
          <Button size="sm" onClick={() => setNbModalOpen(true)}>
            <FolderPlus className="h-4 w-4" /> New Notebook
          </Button>
        </div>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Notebooks & Pages Sidebar */}
        <div className="no-print space-y-4 lg:col-span-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              className="mv-input !pl-9 !py-2 text-xs"
              placeholder="Search all notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="mv-card p-3">
            <div className="mb-2 px-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              Notebooks ({state.notebooks.length})
            </div>
            <div className="space-y-1">
              {state.notebooks.map((nb) => {
                const active = nb.id === activeNotebook?.id;
                const count = state.pages.filter((p) => p.notebookId === nb.id).length;
                return (
                  <div
                    key={nb.id}
                    className={`flex items-center justify-between rounded-[10px] px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNotebook(nb.id);
                        const first = state.pages.find((p) => p.notebookId === nb.id);
                        if (first) setActivePage(first.id);
                      }}
                      className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left"
                    >
                      <span className="truncate">{nb.title}</span>
                      <span className="text-[10px] opacity-70">{count}</span>
                    </button>
                    {state.notebooks.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete ${nb.title}`}
                        onClick={() => deleteNotebook(nb.id)}
                        className="ml-1.5 cursor-pointer rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--coral)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mv-card p-3">
            <div className="mb-2 flex items-center justify-between px-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                {search ? 'Search Results' : 'Pages'}
              </span>
              {activeNotebook && (
                <button
                  type="button"
                  onClick={() => createPage(activeNotebook.id, 'Untitled Note', 'Notes')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-[var(--accent-ink)] hover:bg-[var(--accent-soft)]"
                >
                  <FilePlus2 className="h-3.5 w-3.5" /> New
                </button>
              )}
            </div>
            <div className="space-y-1 max-h-[360px] overflow-y-auto">
              {visiblePages.length === 0 ? (
                <p className="px-2 py-4 text-center text-xs text-[var(--ink-muted)]">
                  No pages yet. Click “New” to create one.
                </p>
              ) : (
                visiblePages.map((pg) => {
                  const active = pg.id === activePage?.id;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => {
                        setActiveNotebook(pg.notebookId);
                        setActivePage(pg.id);
                      }}
                      className={`w-full cursor-pointer rounded-[10px] border p-2.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/50'
                          : 'border-transparent hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {pg.pinned && <Pin className="h-3 w-3 shrink-0 text-[var(--coral)]" />}
                        <span className="truncate text-xs font-bold text-[var(--ink)]">{pg.title}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[10px] text-[var(--ink-muted)]">
                        <span>{pg.category}</span>
                        <span>{new Date(pg.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Editor Area */}
        <div className={showFormulas ? 'lg:col-span-6' : 'lg:col-span-9'}>
          {!activePage ? (
            <EmptyState
              icon={<FilePlus2 className="h-5 w-5" />}
              title="Pick or create a notebook page"
              description="Every equation, table, highlight, and proof scratchpad autosaves automatically."
              action={
                activeNotebook && (
                  <Button onClick={() => createPage(activeNotebook.id, 'New Study Note', 'Notes')}>
                    Create First Page
                  </Button>
                )
              }
            />
          ) : (
            <div className="mv-card mv-print-sheet p-5 sm:p-7">
              {/* Page Meta Row */}
              <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="mv-input !w-auto !py-1 text-xs font-semibold"
                    value={activePage.category}
                    onChange={(e) =>
                      updatePage(activePage.id, {
                        category: e.target.value as NotebookPage['category'],
                      })
                    }
                  >
                    {PAGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <Badge tone="sage">
                    <Check className="h-3 w-3" /> {saveLabel}
                  </Badge>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => updatePage(activePage.id, { pinned: !activePage.pinned })}
                  >
                    <Pin className="h-3.5 w-3.5" fill={activePage.pinned ? 'currentColor' : 'none'} />
                    {activePage.pinned ? 'Pinned' : 'Pin'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      deletePage(activePage.id);
                      notify('Page deleted', activePage.title, 'amber');
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--coral)]" />
                  </Button>
                </div>
              </div>

              <input
                className="font-editorial mb-4 w-full bg-transparent text-2xl font-medium tracking-tight text-[var(--ink)] outline-none sm:text-3xl"
                value={activePage.title}
                onChange={(e) => updatePage(activePage.id, { title: e.target.value })}
                placeholder="Page title…"
              />

              <MathNotebookEditor
                key={activePage.id}
                contentHtml={activePage.contentHtml}
                onChangeHtml={handleContentChange}
                onSaveFormula={(latex) =>
                  addFormula({
                    title: activePage.title.slice(0, 40) || 'Saved Equation',
                    latex,
                    topic:
                      activeNotebook?.subject && activeNotebook.subject !== 'General'
                        ? activeNotebook.subject
                        : 'Number Theory',
                    note: `Captured from "${activePage.title}"`,
                  })
                }
              />
            </div>
          )}
        </div>

        {/* Formula Bank Drawer */}
        {showFormulas && (
          <div className="no-print lg:col-span-3">
            <div className="mv-card sticky top-[76px] p-4">
              <div className="mb-3 text-sm font-bold text-[var(--ink)]">Saved Formula Bank</div>
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
                {state.formulas.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 p-3"
                  >
                    <div className="text-xs font-bold text-[var(--ink)]">{f.title}</div>
                    <div
                      className="mt-2 overflow-x-auto rounded-lg bg-[var(--surface)] p-2 text-center text-sm"
                      dangerouslySetInnerHTML={{ __html: renderLatex(f.latex, false) }}
                    />
                    <div className="mt-1.5 text-[10px] text-[var(--ink-muted)]">{f.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Notebook Modal */}
      <Modal
        open={nbModalOpen}
        onClose={() => setNbModalOpen(false)}
        title="Create New Notebook"
        subtitle="Organize chapters, theorem sheets, or proof drafts."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Title</label>
            <input
              className="mv-input"
              placeholder="e.g. Combinatorics Tricks"
              value={newNbTitle}
              onChange={(e) => setNewNbTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Subject</label>
              <select
                className="mv-input"
                value={newNbSubject}
                onChange={(e) => setNewNbSubject(e.target.value as CourseCategory | 'General')}
              >
                <option value="General">General</option>
                {COURSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Color</label>
              <select
                className="mv-input"
                value={newNbColor}
                onChange={(e) => setNewNbColor(e.target.value as Notebook['color'])}
              >
                <option value="lavender">Lavender</option>
                <option value="coral">Coral</option>
                <option value="sage">Sage</option>
                <option value="midnight">Midnight</option>
                <option value="amber">Amber</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--ink-muted)]">Description</label>
            <input
              className="mv-input"
              placeholder="Short note about what lives here…"
              value={newNbDesc}
              onChange={(e) => setNewNbDesc(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNbModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateNotebook} disabled={!newNbTitle.trim()}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
