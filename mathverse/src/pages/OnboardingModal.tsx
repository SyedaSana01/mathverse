import { useState } from 'react';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { AVATAR_OPTIONS, COURSE_CATEGORIES } from '../data/achievements';
import { useStore } from '../lib/store';
import { Button, Modal, MathText } from '../components/ui';
import type { CourseCategory, ExperienceLevel, UserProfile } from '../types';

export function OnboardingModal({
  open,
  onClose,
  onComplete,
}: {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
}) {
  const { state, updateProfile } = useStore();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(state.profile.displayName === 'Explorer' ? '' : state.profile.displayName);
  const [grade, setGrade] = useState<UserProfile['grade']>(state.profile.grade);
  const [level, setLevel] = useState<ExperienceLevel>(state.profile.level);
  const [interests, setInterests] = useState<CourseCategory[]>(state.profile.interests);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(state.profile.dailyGoalMinutes);
  const [avatarId, setAvatarId] = useState(state.profile.avatarId);
  const [miniAnswer, setMiniAnswer] = useState('');
  const [miniChecked, setMiniChecked] = useState<'idle' | 'correct' | 'hint'>('idle');

  const toggleInterest = (cat: CourseCategory) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const finish = () => {
    updateProfile(
      {
        displayName: displayName.trim() || 'Explorer',
        grade,
        level,
        interests: interests.length ? interests : ['Number Theory'],
        dailyGoalMinutes,
        dailyGoalXp: dailyGoalMinutes * 4,
        avatarId,
        onboarded: true,
      },
      true
    );
    setStep(0);
    onComplete();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        step === 0
          ? 'Welcome to MathVerse'
          : step === 1
          ? 'Your Mathematical Identity'
          : 'Warm-up Challenge'
      }
      subtitle={`Step ${step + 1} of 3 — Personalize your learning universe in under a minute.`}
      maxWidth="max-w-lg"
    >
      {step === 0 && (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Display Name
            </label>
            <input
              className="mv-input"
              placeholder="e.g. Aarav, Meera, Maya…"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Class / Grade
              </label>
              <select
                className="mv-input"
                value={grade}
                onChange={(e) => setGrade(e.target.value as UserProfile['grade'])}
              >
                {(['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Independent'] as const).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Experience Level
              </label>
              <select
                className="mv-input"
                value={level}
                onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
              >
                {(['Beginner', 'Explorer', 'Contest Prep', 'Olympiad'] as const).map((lv) => (
                  <option key={lv} value={lv}>{lv}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Daily Goal ({dailyGoalMinutes} min/day · {dailyGoalMinutes * 4} XP)
            </label>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button onClick={() => setStep(1)}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Choose Your Avatar
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {AVATAR_OPTIONS.map((av) => {
                const selected = avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`cursor-pointer rounded-[14px] border p-3 text-center transition-all ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="font-editorial text-2xl font-semibold text-[var(--ink)]">
                      {av.symbol}
                    </div>
                    <div className="mt-1 text-xs font-bold text-[var(--ink)]">{av.label}</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">{av.tagline}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Topics That Excite You
            </div>
            <div className="flex flex-wrap gap-2">
              {COURSE_CATEGORIES.map((cat) => {
                const active = interests.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleInterest(cat)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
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

          <div className="flex justify-between pt-2">
            <Button variant="secondary" onClick={() => setStep(0)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button onClick={() => setStep(2)}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="rounded-[16px] border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--coral-ink)]">
              Optional 10-Second Spark
            </div>
            <p className="font-editorial mt-2 text-lg text-[var(--ink)]">
              <MathText text="What is $1 + 3 + 5 + 7 + 9$? (Hint: count the terms and square!)" />
            </p>
            <div className="mt-3 flex gap-2">
              <input
                className="mv-input max-w-[140px]"
                placeholder="Your answer"
                value={miniAnswer}
                onChange={(e) => {
                  setMiniAnswer(e.target.value);
                  setMiniChecked('idle');
                }}
              />
              <Button
                variant="secondary"
                onClick={() => setMiniChecked(miniAnswer.trim() === '25' ? 'correct' : 'hint')}
              >
                Check
              </Button>
            </div>
            {miniChecked === 'correct' && (
              <div className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--sage)]">
                <Check className="h-4 w-4" /> Spot on! The sum of the first $n$ odd numbers is always $n^2 = 5^2 = 25$.
              </div>
            )}
            {miniChecked === 'hint' && (
              <div className="mt-2.5 text-sm text-[var(--amber)]">
                Close! Pair outer numbers: (1+9) + (3+7) + 5.
              </div>
            )}
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button variant="coral" onClick={finish}>
              Launch My Universe (+50 XP)
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
