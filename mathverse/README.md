# MathVerse

**Think. Explore. Solve. Become a Mathematician.**

MathVerse is an interactive mathematics notebook, learning platform, gamified problem-solving arena, and real-time mathematical laboratory built for students in Classes 8–12 (including advanced program & SUMaC preparation).

## What’s Included

- **Welcome & Onboarding** — Guest-friendly sample access, avatar/identity selection, grade/level personalization, daily XP goal, and warm-up challenge.
- **My Universe Dashboard** — Daily goal ring, streak tracker, Explorer Level progress, visual 10-chapter learning journey, live 7-day XP chart (Recharts), daily challenge, recent notebook pages, and achievements preview.
- **Explore Mathematics (Course Library)** — Searchable & filterable across 10 mathematical domains and 4 difficulty levels. Includes the 10-chapter **SUMaC Mathematics — Advanced Foundations** course shell.
- **Chapter Learning Workspace** — Theory sections, bookmarkable definitions & theorems, worked examples with collapsible steps, direct Math Lab links, revision summaries, and a side-by-side persistent scratchpad.
- **Smart Digital Notebook** — Full notebook & page CRUD, Tiptap rich-text editor with a custom live **KaTeX LaTeX equation node**, highlights, tables, image attachments, formula bank drawer, autosave, global search, and PDF export (`window.print()`).
- **Problem-Solving Arena** — Supports Multiple Choice, Numeric, Algebraic Equivalence (safe recursive-descent parser, no `eval`), True/False, Proof-Writing (with live LaTeX preview — never falsely fails valid proofs), and Mathematical Investigations. Includes hint ladders, step-by-step solutions with verification status badges, mistake journal logging, and error reporting.
- **Math Laboratory** — 6 live-computed playgrounds: Function Plotter, Prime Explorer (Sieve + factorization + Euler’s $\varphi$), Modular Arithmetic Wheel, Pascal’s Triangle (with mod-2 Sierpiński mode), Graph Theory Sandbox (Handshaking Lemma, 2-coloring, Eulerian check, BFS shortest path), and Regular Polygon Explorer.
- **AI Mathematics Mentor** — 5 modes (*Teach me*, *Give me a hint*, *Check my reasoning*, *Explain step by step*, *Challenge me*), backed by a secure server endpoint `/api/mentor` supporting **Gemini** (`GEMINI_API_KEY`) and **Anthropic** (`ANTHROPIC_API_KEY`). Shows an honest offline Demo Mode whenever no server key is set.
- **Revision Centre** — Topic mastery breakdown chart, SM-2 spaced-repetition flashcards, saved formulas, bookmarked theorems, mistake journal, and a 5-minute timed sprint drill.
- **Content Manager & SUMaC Importer** — Lossless importer for numbered Markdown/plain text or JSON problem sets (e.g. your exact 100-problem SUMaC book). Unverified solutions are honestly tagged `pending`.

## Local Development

```bash
npm install
npm run dev
```

To run the production build together with the `/api/mentor` backend server:

```bash
npm run build
npm start
```

## Hosting on Google AI Studio

1. Push this repository to GitHub (or import the folder directly into Google AI Studio Build mode).
2. Set `GEMINI_API_KEY` in your Google AI Studio / Cloud Run environment variables to turn on live AI Mathematics Mentor responses (it stays strictly server-side inside `server/index.mjs`).
3. Deploy directly using the included `Dockerfile` or `npm run build && npm start`.

## Optional Supabase Database Migration

All client features work out-of-the-box with persistent `localStorage`. When migrating to multi-device accounts, apply `supabase/migrations/001_mathverse_schema.sql` in your Supabase SQL editor to create all separated curriculum/user tables with Row Level Security enabled.

## Importing the SUMaC 100-Problem Book

Open **Content Manager → SUMaC Book Importer**, choose the target chapter/topic/difficulty, paste your numbered problem statements or JSON array, preview the parsed output, and click **Import**. Original problem numbering and exact statements are preserved without rewriting or inventing missing solutions.

## Running Math Engine Tests

```bash
npm test
```
