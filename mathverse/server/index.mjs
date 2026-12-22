import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const app = express();
const PORT = Number(process.env.PORT || 8080);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const MODE_INSTRUCTIONS = {
  teach: 'Explain the concept clearly with intuition, a tiny example, and accurate LaTeX using $...$.',
  hint: 'Give only a thoughtful Socratic nudge/hint without revealing the full solution.',
  check_reasoning: 'Carefully evaluate logical steps, praise valid ideas, and point out any gaps, unstated assumptions, or edge cases.',
  step_by_step: 'Break the reasoning down into numbered, easy-to-follow steps with accurate LaTeX.',
  challenge: 'Offer one intriguing follow-up challenge problem tailored to the student level.',
};

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    anthropicConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
  });
});

app.post('/api/mentor', async (req, res) => {
  const { prompt, mode = 'hint', grade = 'Class 10', level = 'Explorer' } = req.body ?? {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Missing prompt string' });
  }

  const systemPrompt = [
    'You are the MathVerse AI Mathematics Mentor for school students (Classes 8–12).',
    `Student context: ${grade}, level: ${level}.`,
    `Mode instruction: ${MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.hint}`,
    'Never fabricate theorems or fake references. Be encouraging, rigorous, and concise. Use $...$ for inline LaTeX.',
  ].join('\n');

  // 1. Prefer GEMINI_API_KEY (native to Google AI Studio)
  if (process.env.GEMINI_API_KEY) {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        }),
      });
      if (!r.ok) throw new Error(`Gemini HTTP ${r.status}`);
      const data = await r.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') || '';
      if (text) {
        return res.json({ reply: text, demo: false, provider: 'gemini' });
      }
    } catch (err) {
      console.error('Gemini mentor error:', err);
    }
  }

  // 2. Fallback to ANTHROPIC_API_KEY if configured
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
          max_tokens: 800,
          system: systemPrompt,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!r.ok) throw new Error(`Anthropic HTTP ${r.status}`);
      const data = await r.json();
      const text = Array.isArray(data?.content)
        ? data.content.map((c) => c.text).filter(Boolean).join('\n')
        : '';
      if (text) {
        return res.json({ reply: text, demo: false, provider: 'anthropic' });
      }
    } catch (err) {
      console.error('Anthropic mentor error:', err);
    }
  }

  // 3. Honest Demo Mode when no server key is set
  return res.json({
    demo: true,
    provider: 'demo-mode',
    reply:
      `**Offline Demo Mode** — No \`GEMINI_API_KEY\` or \`ANTHROPIC_API_KEY\` is configured on this server yet.\n\n` +
      `For your question (${grade}, *${mode}* mode): start by checking $2$–$3$ small cases, list every hypothesis explicitly, and test whether any step divides by a factor that isn’t coprime or zero.\n\n` +
      `Configure \`GEMINI_API_KEY\` in Google AI Studio / Cloud Run environment secrets to enable live responses.`,
  });
});

// Serve production Vite build
app.use(express.static(distDir));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MathVerse server listening on http://localhost:${PORT}`);
});
