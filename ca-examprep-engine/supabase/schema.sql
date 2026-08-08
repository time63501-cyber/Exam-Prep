-- CA Inter Exam Prep — core schema. Run in the Supabase SQL editor.
-- Assumes Supabase Auth (auth.users) is enabled.

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  target_attempt text, -- e.g. "Nov 2026"
  created_at timestamptz default now()
);

create table if not exists ingested_sources (
  path text primary key,       -- source repo file path
  sha text not null,           -- git blob sha, used to detect changes
  ingested_at timestamptz default now()
);

create table if not exists questions (
  id text primary key,
  subject text not null,
  chapter_id text not null,
  topic_tags text[] default '{}',
  source_type text not null check (source_type in ('pyq','mtp','rtp','qb','concept','textbook')),
  source_label text,
  question_number text,
  type text not null check (type in ('mcq','descriptive')),
  marks int,
  text text not null,
  options jsonb,               -- [{key,text}] for MCQ
  correct_option text,          -- for MCQ
  model_answer jsonb,           -- ModelAnswer shape (keywords/steps/finalAnswer) for descriptive
  confidence numeric default 1.0,
  md_path text,                 -- path of the generated markdown file in the website repo
  created_at timestamptz default now()
);
create index if not exists idx_questions_chapter on questions(chapter_id);
create index if not exists idx_questions_source_type on questions(source_type);
create index if not exists idx_questions_topic_tags on questions using gin(topic_tags);

create table if not exists review_queue (
  id bigint generated always as identity primary key,
  reason text not null,
  question_id text,
  source_path text,
  question_number text,
  text text,
  confidence numeric,
  resolved boolean default false,
  created_at timestamptz default now()
);

create table if not exists attempts (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  question_id text references questions(id),
  question_type text not null,
  selected_option text,                 -- MCQ
  is_correct boolean,                    -- MCQ
  user_answer_text text,                 -- descriptive: typed or OCR'd
  algo_score_pct numeric,                -- descriptive: match-engine total score
  self_assigned_marks numeric,           -- descriptive: student's own grading
  max_marks numeric,
  match_breakdown jsonb,                 -- full GradingResult, for review/analytics
  score_pct numeric,
  created_at timestamptz default now()
);
create index if not exists idx_attempts_user on attempts(user_id);
create index if not exists idx_attempts_question on attempts(question_id);

create table if not exists weak_topics (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  chapter_id text not null,
  topic_tags text[] default '{}',
  weight numeric default 1,
  review_interval_days numeric default 1,
  ease_factor numeric default 2.5,
  repetitions int default 0,
  next_review_at timestamptz default now(),
  last_missed_at timestamptz,
  unique(user_id, chapter_id)
);
create index if not exists idx_weak_topics_user on weak_topics(user_id);
create index if not exists idx_weak_topics_next_review on weak_topics(next_review_at);

create table if not exists supplement_history (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  question_id text references questions(id),
  shown_at timestamptz default now()
);

-- Row Level Security: users only see their own attempts/weak-topics/profile.
alter table profiles enable row level security;
alter table attempts enable row level security;
alter table weak_topics enable row level security;
alter table supplement_history enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own attempts" on attempts for all using (auth.uid() = user_id);
create policy "own weak topics" on weak_topics for all using (auth.uid() = user_id);
create policy "own supplement history" on supplement_history for all using (auth.uid() = user_id);

-- questions readable by any authenticated user; writes only via service role (ingest pipeline).
alter table questions enable row level security;
create policy "questions readable by authenticated users" on questions for select using (auth.role() = 'authenticated');
