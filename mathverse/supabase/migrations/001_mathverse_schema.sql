-- MathVerse PostgreSQL Schema for Supabase
-- Separates shared curriculum content from private per-student data with Row Level Security.

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Explorer',
  grade text not null default 'Class 10',
  experience_level text not null default 'Explorer',
  interests text[] not null default '{}',
  daily_goal_minutes int not null default 25,
  daily_goal_xp int not null default 100,
  avatar_id text not null default 'ramanujan',
  role text not null default 'student' check (role in ('student', 'admin')),
  streak_days int not null default 0,
  last_active_date date,
  created_at timestamptz not null default now()
);

-- 2. Shared Curriculum Content
create table if not exists public.courses (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  category text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard', 'Olympiad')),
  estimated_hours numeric not null default 10,
  objectives text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id text primary key,
  course_id text not null references public.courses(id) on delete cascade,
  chapter_number int not null,
  title text not null,
  topic text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard', 'Olympiad')),
  estimated_minutes int not null default 45,
  summary text not null default '',
  introduction text not null default '',
  objectives text[] not null default '{}',
  theory_sections jsonb not null default '[]'::jsonb,
  definitions_and_theorems jsonb not null default '[]'::jsonb,
  worked_examples jsonb not null default '[]'::jsonb,
  revision_summary text[] not null default '{}',
  source_status text not null default 'sample-starter',
  unique (course_id, chapter_number)
);

create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses(id) on delete cascade,
  chapter_number int not null,
  question_number int not null,
  title text not null,
  statement text not null,
  question_type text not null check (question_type in ('mcq', 'numeric', 'algebraic', 'true_false', 'proof', 'investigation')),
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard', 'Olympiad')),
  topic text not null,
  tags text[] not null default '{}',
  options jsonb,
  correct_answer text,
  hints jsonb not null default '[]'::jsonb,
  solution_steps jsonb not null default '[]'::jsonb,
  solution_status text not null default 'pending' check (solution_status in ('verified', 'draft-review', 'pending')),
  common_mistakes jsonb not null default '[]'::jsonb,
  xp_reward int not null default 50,
  created_at timestamptz not null default now()
);

-- 3. Private Student Data
create table if not exists public.user_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  status text not null default 'unattempted' check (status in ('unattempted', 'attempted', 'solved', 'needs_review')),
  attempts int not null default 0,
  last_answer text,
  proof_draft text,
  hints_revealed int not null default 0,
  marked_for_later boolean not null default false,
  solved_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);

create table if not exists public.notebooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null default 'General',
  color text not null default 'lavender',
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notebook_pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notebook_id uuid not null references public.notebooks(id) on delete cascade,
  title text not null,
  chapter_ref text,
  category text not null default 'Notes',
  content_html text not null default '',
  tags text[] not null default '{}',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  ref_id text not null,
  title text not null,
  subtitle text not null default '',
  latex text,
  topic text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount int not null,
  reason text not null,
  source text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  front text not null,
  back text not null,
  topic text not null,
  interval_days int not null default 1,
  ease numeric not null default 2.5,
  repetitions int not null default 0,
  due_at date not null default current_date
);

create table if not exists public.error_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  problem_id text not null,
  problem_title text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.chapters enable row level security;
alter table public.problems enable row level security;
alter table public.user_progress enable row level security;
alter table public.notebooks enable row level security;
alter table public.notebook_pages enable row level security;
alter table public.bookmarks enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.flashcards enable row level security;
alter table public.error_reports enable row level security;

-- Public read access for published curriculum
create policy "Public read courses" on public.courses for select using (true);
create policy "Public read chapters" on public.chapters for select using (true);
create policy "Public read problems" on public.problems for select using (true);

-- Strict per-user ownership policies
create policy "Own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Own progress" on public.user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own notebooks" on public.notebooks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own pages" on public.notebook_pages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own bookmarks" on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own xp" on public.xp_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own achievements" on public.achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own flashcards" on public.flashcards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Submit own error report" on public.error_reports for insert with check (auth.uid() = user_id);
create policy "View own error reports" on public.error_reports for select using (auth.uid() = user_id);
