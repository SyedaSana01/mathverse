import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import clsx from 'clsx';
import { renderMathProse } from '../../lib/katex';
import type { Difficulty } from '../../types';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'coral' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-[11px] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none';
  const variants = {
    primary:
      'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] shadow-[0_2px_10px_-3px_rgba(98,84,216,0.45)] active:scale-[0.98]',
    coral:
      'bg-[var(--coral)] text-white hover:bg-[var(--coral-hover)] shadow-[0_2px_10px_-3px_rgba(228,98,86,0.45)] active:scale-[0.98]',
    secondary:
      'bg-[var(--bg-subtle)] text-[var(--ink)] border border-[var(--border)] hover:border-[var(--border-strong)]',
    outline:
      'bg-transparent text-[var(--ink)] border border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
    ghost: 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]',
    danger: 'bg-[var(--coral-soft)] text-[var(--coral-ink)] hover:opacity-90',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-[15px] px-5 py-3',
    icon: 'p-2',
  };
  return <button className={clsx(base, variants[variant], sizes[size], className)} {...props} />;
}

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: 'neutral' | 'lavender' | 'coral' | 'sage' | 'amber' | 'midnight';
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border border-[var(--border)]',
    lavender: 'bg-[var(--accent-soft)] text-[var(--accent-ink)]',
    coral: 'bg-[var(--coral-soft)] text-[var(--coral-ink)]',
    sage: 'bg-[var(--sage-soft)] text-[var(--sage)]',
    amber: 'bg-[var(--amber-soft)] text-[var(--amber)]',
    midnight: 'bg-[var(--midnight-soft)] text-[var(--midnight)]',
  };
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const map: Record<Difficulty, 'sage' | 'lavender' | 'amber' | 'coral'> = {
    Easy: 'sage',
    Medium: 'lavender',
    Hard: 'amber',
    Olympiad: 'coral',
  };
  return <Badge tone={map[difficulty]}>{difficulty}</Badge>;
}

export function MathText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMathProse(text) }}
    />
  );
}

export function ProgressBar({
  value,
  color = 'accent',
  height = 8,
  className,
}: {
  value: number;
  color?: 'accent' | 'coral' | 'sage';
  height?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const bg =
    color === 'coral' ? 'var(--coral)' : color === 'sage' ? 'var(--sage)' : 'var(--accent)';
  return (
    <div
      className={clsx('w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]', className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${clamped}%`, backgroundColor: bg }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 76,
  stroke = 7,
  color = 'var(--accent)',
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-subtle)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm font-bold leading-none text-[var(--ink)]">{label}</span>
        {sublabel && <span className="mt-0.5 text-[10px] text-[var(--ink-muted)]">{sublabel}</span>}
      </div>
    </div>
  );
}

export function Collapsible({
  title,
  badge,
  defaultOpen = false,
  children,
}: {
  title: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
          {open ? (
            <ChevronDown className="h-4 w-4 text-[var(--ink-muted)]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[var(--ink-muted)]" />
          )}
          {title}
        </span>
        {badge}
      </button>
      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {children}
        </div>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-xl',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(12,20,36,0.52)] p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={clsx(
          'mv-card relative max-h-[90vh] w-full overflow-y-auto p-6 shadow-[var(--shadow-lg)]',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--ink)]">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-[var(--ink-secondary)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[var(--ink)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
