import { useState } from 'react';
import { Send, Sparkles, Trash2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { Badge, Button, MathText } from '../components/ui';
import type { MentorMode } from '../types';

const MODES: Array<{ id: MentorMode; label: string; desc: string }> = [
  { id: 'teach', label: 'Teach me', desc: 'Simple intuition & core idea' },
  { id: 'hint', label: 'Give me a hint', desc: 'Nudge without spoiling the answer' },
  { id: 'check_reasoning', label: 'Check my reasoning', desc: 'Look for gaps & edge cases' },
  { id: 'step_by_step', label: 'Explain step by step', desc: 'Structured breakdown' },
  { id: 'challenge', label: 'Challenge me', desc: 'Suggest a follow-up twist' },
];

const QUICK_PROMPTS = [
  'Why does Fermat’s Little Theorem require p to be prime?',
  'Give me a hint for proving there are infinitely many primes.',
  'Check my reasoning: "Since 6a ≡ 6b (mod 10), divide both sides by 6 to get a ≡ b (mod 10)."',
  'Give me a Class 10 challenge on the Pigeonhole Principle.',
];

function buildHonestDemoReply(question: string, mode: MentorMode, grade: string): string {
  const q = question.toLowerCase();
  const modeHeader: Record<MentorMode, string> = {
    teach: '**Guided Intuition (Demo Mode)**',
    hint: '**Socratic Hint (Demo Mode)**',
    check_reasoning: '**Reasoning Check (Demo Mode)**',
    step_by_step: '**Step-by-Step Guide (Demo Mode)**',
    challenge: '**Follow-Up Challenge (Demo Mode)**',
  };

  if (q.includes('6a') || q.includes('cancel') || q.includes('mod 10')) {
    return `${modeHeader[mode]} — tailored for ${grade}:\n\nSpot the hidden hypothesis! You can only cancel a factor $c$ in $ca \\equiv cb \\pmod{m}$ when $\\gcd(c, m) = 1$.\n\nHere $\\gcd(6, 10) = 2 \\neq 1$, so dividing out $6$ also shrinks the modulus to $\\frac{10}{2} = 5$. Try $a = 0, b = 5$ as a quick counterexample.\n\n*Connect \`GEMINI_API_KEY\` or \`ANTHROPIC_API_KEY\` on the server for live AI Mentor responses.*`;
  }

  if (q.includes('fermat') || q.includes('prime')) {
    return `${modeHeader[mode]} — tailored for ${grade}:\n\nFermat’s Little Theorem states that if $p$ is prime and $p \\nmid a$, then $a^{p-1} \\equiv 1 \\pmod{p}$.\n\nWhy must $p$ be prime? Because the proof multiplies $a, 2a, \\dots, (p-1)a \\pmod{p}$ and cancels $(p-1)!$ — which is only allowed when every nonzero residue is coprime to $p$.\n\n*Connect \`GEMINI_API_KEY\` or \`ANTHROPIC_API_KEY\` on the server for live open-ended AI responses.*`;
  }

  if (q.includes('infinite') || q.includes('euclid')) {
    return `${modeHeader[mode]} — tailored for ${grade}:\n\nHint: Imagine someone hands you a finite list of primes $p_1, p_2, \\dots, p_n$ claiming it is complete. Consider $N = p_1 p_2 \\cdots p_n + 1$. Can any prime on that list divide $N$?\n\n*Connect \`GEMINI_API_KEY\` or \`ANTHROPIC_API_KEY\` on the server for live AI Mentor feedback.*`;
  }

  return `${modeHeader[mode]} — tailored for ${grade}:\n\nGreat question! Here is a reliable mathematical habit before jumping to a formula:\n1. Test $2$–$3$ small cases by hand.\n2. Identify what stays unchanged (**invariant**) or what repeats (**modulo / symmetry**).\n3. Write down your claim and try to construct a counterexample.\n\n*Note: No live AI API key is currently configured on the server (\`/api/mentor\`), so this is an offline guided response. Add \`GEMINI_API_KEY\` (ideal for Google AI Studio) or \`ANTHROPIC_API_KEY\` in your environment to enable full interactive mentoring.*`;
}

export function MentorPage() {
  const { state, addMentorMessage, clearMentorMessages } = useStore();
  const [mode, setMode] = useState<MentorMode>('hint');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<'unknown' | 'live' | 'demo'>('unknown');

  const send = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;
    setInput('');
    addMentorMessage({ role: 'user', content: prompt, mode });
    setLoading(true);

    try {
      const res = await fetch('/api/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          mode,
          grade: state.profile.grade,
          level: state.profile.level,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string; demo?: boolean; provider?: string };
        if (data.reply) {
          setApiStatus(data.demo ? 'demo' : 'live');
          addMentorMessage({
            role: 'assistant',
            content: data.reply,
            mode,
            isDemo: Boolean(data.demo),
            provider: data.provider,
          });
          setLoading(false);
          return;
        }
      }
      throw new Error('Fallback to demo state');
    } catch {
      setApiStatus('demo');
      addMentorMessage({
        role: 'assistant',
        content: buildHonestDemoReply(prompt, mode, state.profile.grade),
        mode,
        isDemo: true,
        provider: 'offline-demo',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-editorial text-3xl font-medium tracking-tight text-[var(--ink)]">
              AI Mathematics Mentor
            </h1>
            <Badge tone={apiStatus === 'live' ? 'sage' : 'amber'}>
              {apiStatus === 'live' ? 'Live API' : 'Demo Mode (no server key)'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Encourages independent proof thinking — tuned to {state.profile.grade} ({state.profile.level}).
          </p>
        </div>

        {state.mentorMessages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearMentorMessages}>
            <Trash2 className="h-4 w-4" /> Clear Chat
          </Button>
        )}
      </div>

      {/* Mode Selector */}
      <div className="grid gap-2 sm:grid-cols-5">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`cursor-pointer rounded-[12px] border p-3 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-xs font-bold text-[var(--ink)]">{m.label}</div>
              <div className="mt-0.5 text-[10px] text-[var(--ink-muted)]">{m.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Chat Transcript */}
      <div className="mv-card flex min-h-[340px] max-h-[460px] flex-col p-5">
        <div className="flex-1 space-y-4 overflow-y-auto pb-4">
          {state.mentorMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-[var(--ink)]">Ask anything mathematical</h2>
              <p className="mt-1 max-w-md text-sm text-[var(--ink-secondary)]">
                API keys stay strictly server-side at <code>/api/mentor</code> (supports both Gemini for Google AI Studio and Anthropic). When unconfigured, you get an honest offline demo preview.
              </p>
              <div className="mt-5 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => send(qp)}
                    className="cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--bg-subtle)]/60 p-3 text-left text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            state.mentorMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-[16px] px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink)]'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase opacity-75">
                    <span>{msg.role === 'user' ? state.profile.displayName : 'MathVerse Mentor'}</span>
                    <span>·</span>
                    <span>{MODES.find((m) => m.id === msg.mode)?.label}</span>
                  </div>
                  <MathText text={msg.content} />
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="text-xs font-medium text-[var(--ink-muted)]">Thinking carefully…</div>
          )}
        </div>

        <div className="flex gap-2 border-t border-[var(--border)] pt-4">
          <input
            className="mv-input"
            placeholder={`Ask in "${MODES.find((m) => m.id === mode)?.label}" mode…`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
          />
          <Button onClick={() => send()} disabled={!input.trim() || loading}>
            <Send className="h-4 w-4" /> Send
          </Button>
        </div>
      </div>
    </div>
  );
}
