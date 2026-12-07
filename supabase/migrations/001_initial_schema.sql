-- 001_initial_schema.sql
-- English Learning Portal — PostgreSQL Schema for Supabase

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role text not null default 'student' check (role in ('admin', 'student', 'lecturer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Lessons
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  introduction text not null default '',
  estimated_duration text not null default '45 mins',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  display_order integer not null default 1,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Learning Objectives
create table if not exists public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  objective_text text not null,
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 4. 5E Lesson Phases
create table if not exists public.lesson_phases (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  phase_type text not null check (phase_type in ('ENGAGE', 'EXPLORE', 'EXPLAIN', 'ELABORATE', 'EVALUATE')),
  title text not null,
  introduction text not null default '',
  instructions text not null default '',
  content text not null default '',
  display_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lesson_id, phase_type)
);

-- 5. Learning Resources (Audio, Video, Written Documents)
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  phase_id uuid references public.lesson_phases(id) on delete set null,
  objective_id uuid references public.learning_objectives(id) on delete set null,
  title text not null,
  description text not null default '',
  instructions text not null default '',
  resource_type text not null check (resource_type in ('AUDIO', 'VIDEO', 'DOCUMENT')),
  document_category text,
  storage_path text not null,
  original_filename text not null,
  mime_type text not null,
  file_size bigint not null default 0,
  transcript text,
  transcript_path text,
  captions_path text,
  attribution text,
  display_order integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Exercises & Assessments
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  phase_id uuid references public.lesson_phases(id) on delete set null,
  title text not null,
  description text not null default '',
  instructions text not null default '',
  exercise_kind text not null default 'PRACTICE' check (exercise_kind in ('PRACTICE', 'ASSESSMENT')),
  passing_score integer not null default 60 check (passing_score >= 0 and passing_score <= 100),
  allow_retry boolean not null default true,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Exercise Questions (Answer keys protected by RLS!)
create table if not exists public.exercise_questions (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  question_text text not null,
  question_type text not null check (question_type in ('MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_IN_BLANK', 'MATCHING')),
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb not null,
  explanation text not null default '',
  marks integer not null default 1 check (marks > 0),
  display_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 8. Assessment Attempts (Inserted ONLY via server-side RPC)
create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  score numeric(6, 2) not null default 0,
  total_marks numeric(6, 2) not null default 0,
  percentage numeric(5, 2) not null default 0,
  passed boolean not null default false,
  submitted_at timestamptz not null default now()
);

-- 9. Assessment Responses (Inserted ONLY via server-side RPC)
create table if not exists public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  question_id uuid not null references public.exercise_questions(id) on delete cascade,
  student_answer jsonb,
  is_correct boolean not null default false,
  marks_awarded numeric(6, 2) not null default 0
);

-- 10. Discussion Topics
create table if not exists public.discussion_topics (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  description text not null default '',
  is_pinned boolean not null default false,
  is_locked boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 11. Discussion Posts
create table if not exists public.discussion_posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.discussion_topics(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  parent_post_id uuid references public.discussion_posts(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Learner Progress (Phase completion tracking)
create table if not exists public.learner_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  phase_id uuid not null references public.lesson_phases(id) on delete cascade,
  completion_status text not null default 'not_started' check (completion_status in ('not_started', 'in_progress', 'completed')),
  completed_at timestamptz,
  unique (student_id, phase_id)
);

-- Indexes for common queries
create index if not exists idx_learning_objectives_lesson on public.learning_objectives(lesson_id);
create index if not exists idx_lesson_phases_lesson on public.lesson_phases(lesson_id);
create index if not exists idx_learning_resources_lesson_phase on public.learning_resources(lesson_id, phase_id);
create index if not exists idx_exercises_lesson_phase on public.exercises(lesson_id, phase_id);
create index if not exists idx_exercise_questions_exercise on public.exercise_questions(exercise_id);
create index if not exists idx_assessment_attempts_student on public.assessment_attempts(student_id);
create index if not exists idx_assessment_attempts_exercise on public.assessment_attempts(exercise_id);
create index if not exists idx_discussion_posts_topic on public.discussion_posts(topic_id);
create index if not exists idx_learner_progress_student_lesson on public.learner_progress(student_id, lesson_id);

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_lessons_updated_at on public.lessons;
create trigger trg_lessons_updated_at before update on public.lessons
for each row execute function public.set_updated_at();

drop trigger if exists trg_lesson_phases_updated_at on public.lesson_phases;
create trigger trg_lesson_phases_updated_at before update on public.lesson_phases
for each row execute function public.set_updated_at();

drop trigger if exists trg_learning_resources_updated_at on public.learning_resources;
create trigger trg_learning_resources_updated_at before update on public.learning_resources
for each row execute function public.set_updated_at();

drop trigger if exists trg_exercises_updated_at on public.exercises;
create trigger trg_exercises_updated_at before update on public.exercises
for each row execute function public.set_updated_at();

drop trigger if exists trg_discussion_posts_updated_at on public.discussion_posts;
create trigger trg_discussion_posts_updated_at before update on public.discussion_posts
for each row execute function public.set_updated_at();
