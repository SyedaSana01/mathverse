import React, { useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Moon,
  NotebookPen,
  Settings2,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';
import { useStore } from '../../lib/store';
import { AVATAR_OPTIONS } from '../../data/achievements';
import type { RouteId } from '../../types';

const NAV_ITEMS: Array<{ id: RouteId; label: string; icon: React.ElementType; group: 'Learn' | 'Practice' | 'Space' }> = [
  { id: 'dashboard', label: 'My Universe', icon: LayoutDashboard, group: 'Learn' },
  { id: 'courses', label: 'Courses', icon: Compass, group: 'Learn' },
  { id: 'notebook', label: 'Notebook', icon: NotebookPen, group: 'Learn' },
  { id: 'arena', label: 'Problem Arena', icon: Swords, group: 'Practice' },
  { id: 'lab', label: 'Math Lab', icon: FlaskConical, group: 'Practice' },
  { id: 'mentor', label: 'AI Mentor', icon: Sparkles, group: 'Practice' },
  { id: 'revision', label: 'Revision', icon: BookMarked, group: 'Space' },
  { id: 'achievements', label: 'Achievements', icon: Trophy, group: 'Space' },
  { id: 'admin', label: 'Content Manager', icon: Settings2, group: 'Space' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, route, navigate, totalXp, levelInfo, toggleTheme, toasts, dismissToast } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const avatar = AVATAR_OPTIONS.find((a) => a.id === state.profile.avatarId) ?? AVATAR_OPTIONS[2];

  const handleNav = (id: RouteId) => {
    navigate(id);
    setMobileOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <button
        type="button"
        onClick={() => handleNav('dashboard')}
        className="flex cursor-pointer items-center gap-2.5 px-4 pt-5 pb-4 text-left"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-lg font-bold text-white shadow-[0_6px_16px_-6px_rgba(98,84,216,0.55)]">
          ∑
        </div>
        <div>
          <div className="text-[16px] font-extrabold tracking-tight text-[var(--ink)] leading-none">
            MathVerse
          </div>
          <div className="mt-0.5 text-[10px] font-medium text-[var(--ink-muted)]">
            Interactive Notebook
          </div>
        </div>
      </button>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {(['Learn', 'Practice', 'Space'] as const).map((group) => (
          <div key={group}>
            <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
              {group}
            </div>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = route === item.id || (route === 'chapter' && item.id === 'courses');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={clsx(
                      'flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2 text-[13.5px] font-semibold transition-all',
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                    )}
                  >
                    <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={active ? 2.25 : 1.9} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Compact Student Status Card */}
      <div className="border-t border-[var(--border)] p-3">
        <div className="rounded-[14px] bg-[var(--bg-subtle)] p-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] border border-[var(--border)] font-editorial text-lg font-semibold text-[var(--accent-ink)]">
              {avatar.symbol}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-[var(--ink)]">
                {state.profile.displayName}
              </div>
              <div className="truncate text-[11px] text-[var(--ink-muted)]">
                Lv.{levelInfo.level} · {levelInfo.title}
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-[var(--accent)]" /> {totalXp} XP
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[var(--coral)]" /> {state.streakDays}d streak
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <BookOpen className="h-3.5 w-3.5" /> Welcome overview
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-[var(--border)] bg-[var(--surface)] lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(12,20,36,0.48)] lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-[264px] bg-[var(--surface)] shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end px-3 pt-3">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="-mt-6 h-[calc(100%-24px)]">{renderSidebarContent()}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/88 px-4 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="cursor-pointer rounded-lg p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[var(--ink-secondary)] capitalize">
              {NAV_ITEMS.find((n) => n.id === route)?.label ?? (route === 'chapter' ? 'Chapter Workspace' : 'MathVerse')}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink)] sm:inline-flex">
              <Flame className="h-3.5 w-3.5 text-[var(--coral)]" />
              {state.streakDays} day{state.streakDays === 1 ? '' : 's'}
            </div>
            <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink)] sm:inline-flex">
              <Zap className="h-3.5 w-3.5 text-[var(--accent)]" />
              {totalXp} XP
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              {state.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Live Toast Notifications */}
      <div className="no-print fixed right-4 bottom-4 z-[60] flex max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="mv-card flex items-start justify-between gap-3 px-4 py-3 shadow-[var(--shadow-md)]"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-[var(--ink)]">{t.title}</div>
              {t.description && (
                <div className="mt-0.5 text-xs text-[var(--ink-secondary)]">{t.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-0.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
