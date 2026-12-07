-- 002_rls_and_functions.sql
-- Row Level Security policies, auth profile trigger, and server-side grading RPCs

-- Ensure authenticated role has PostgreSQL privileges (RLS policies enforce row-level rules)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on all functions in schema public to authenticated;

-- Helper: Check if current user is admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger: Automatically create profile on auth.users signup (ALWAYS role = 'student')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.learning_objectives enable row level security;
alter table public.lesson_phases enable row level security;
alter table public.learning_resources enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_questions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.discussion_topics enable row level security;
alter table public.discussion_posts enable row level security;
alter table public.learner_progress enable row level security;

-- PROFILES policies
create policy "Authenticated users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own full_name only"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "Admins can update any profile"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- LESSONS policies
create policy "Students view published lessons; admins view all"
  on public.lessons for select
  to authenticated
  using (status = 'published' or public.is_admin());

create policy "Admins manage lessons"
  on public.lessons for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- LEARNING OBJECTIVES policies
create policy "View objectives of accessible lessons"
  on public.learning_objectives for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.lessons l
      where l.id = lesson_id and l.status = 'published'
    )
  );

create policy "Admins manage objectives"
  on public.learning_objectives for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- LESSON PHASES policies
create policy "View phases of accessible lessons"
  on public.lesson_phases for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.lessons l
      where l.id = lesson_id and l.status = 'published'
    )
  );

create policy "Admins manage phases"
  on public.lesson_phases for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- LEARNING RESOURCES policies
create policy "Students view published resources of published lessons; admins view all"
  on public.learning_resources for select
  to authenticated
  using (
    public.is_admin()
    or (
      status = 'published'
      and exists (
        select 1 from public.lessons l
        where l.id = lesson_id and l.status = 'published'
      )
    )
  );

create policy "Admins manage resources"
  on public.learning_resources for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- EXERCISES policies
create policy "Students view published exercises; admins view all"
  on public.exercises for select
  to authenticated
  using (
    public.is_admin()
    or (
      status = 'published'
      and exists (
        select 1 from public.lessons l
        where l.id = lesson_id and l.status = 'published'
      )
    )
  );

create policy "Admins manage exercises"
  on public.exercises for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- EXERCISE QUESTIONS policies
-- CRITICAL: Students NEVER have direct SELECT access to exercise_questions (protects correct_answer & explanation)
create policy "Only admins can directly read or manage exercise_questions"
  on public.exercise_questions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ASSESSMENT ATTEMPTS policies
-- Students can view ONLY their own attempts; admins can view all.
-- Direct INSERT/UPDATE/DELETE by students is blocked; must use submit_assessment() RPC.
create policy "Students read own attempts; admins read all"
  on public.assessment_attempts for select
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

create policy "Admins manage assessment attempts"
  on public.assessment_attempts for delete
  to authenticated
  using (public.is_admin());

-- ASSESSMENT RESPONSES policies
create policy "Students read own responses; admins read all"
  on public.assessment_responses for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.assessment_attempts a
      where a.id = attempt_id and a.student_id = auth.uid()
    )
  );

-- DISCUSSION TOPICS policies
create policy "Authenticated users view discussion topics"
  on public.discussion_topics for select
  to authenticated
  using (true);

create policy "Admins manage discussion topics"
  on public.discussion_topics for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- DISCUSSION POSTS policies
create policy "Authenticated users view discussion posts"
  on public.discussion_posts for select
  to authenticated
  using (true);

create policy "Authenticated users create posts in unlocked topics"
  on public.discussion_posts for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.discussion_topics t
      where t.id = topic_id and t.is_locked = false
    )
  );

create policy "Users update own posts; admins update any"
  on public.discussion_posts for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "Users delete own posts; admins delete any"
  on public.discussion_posts for delete
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- LEARNER PROGRESS policies
create policy "Students manage own progress; admins view all"
  on public.learner_progress for select
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

create policy "Students insert own progress"
  on public.learner_progress for insert
  to authenticated
  with check (student_id = auth.uid());

create policy "Students update own progress"
  on public.learner_progress for update
  to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- ============================================================================
-- SERVER-SIDE SECURE RPCs FOR EXERCISES & ASSESSMENTS
-- ============================================================================

-- 1. Fetch questions for a published exercise WITHOUT exposing correct_answer or explanation
create or replace function public.get_exercise_questions(p_exercise_id uuid)
returns table (
  id uuid,
  exercise_id uuid,
  question_text text,
  question_type text,
  options jsonb,
  marks integer,
  display_order integer
)
language sql
security definer
set search_path = public
as $$
  select
    q.id,
    q.exercise_id,
    q.question_text,
    q.question_type,
    q.options,
    q.marks,
    q.display_order
  from public.exercise_questions q
  join public.exercises e on e.id = q.exercise_id
  join public.lessons l on l.id = e.lesson_id
  where q.exercise_id = p_exercise_id
    and (
      public.is_admin()
      or (e.status = 'published' and l.status = 'published')
    )
  order by q.display_order asc, q.created_at asc;
$$;

-- 2. Grade and record an assessment submission securely on the server
-- p_answers format: { "<question_id>": <answer_value>, ... }
create or replace function public.submit_assessment(
  p_exercise_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_exercise public.exercises%rowtype;
  v_attempt_id uuid;
  v_total_marks numeric(6,2) := 0;
  v_score numeric(6,2) := 0;
  v_percentage numeric(5,2) := 0;
  v_passed boolean := false;
  v_q record;
  v_student_ans jsonb;
  v_is_correct boolean;
  v_marks_awarded numeric(6,2);
  v_feedback jsonb := '[]'::jsonb;
  v_existing_count integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_exercise
  from public.exercises
  where id = p_exercise_id;

  if not found then
    raise exception 'Exercise not found';
  end if;

  if v_exercise.status <> 'published' and not public.is_admin() then
    raise exception 'Exercise is not published';
  end if;

  if not v_exercise.allow_retry and not public.is_admin() then
    select count(*) into v_existing_count
    from public.assessment_attempts
    where student_id = v_user_id and exercise_id = p_exercise_id;

    if v_existing_count > 0 then
      raise exception 'Retries are not permitted for this assessment';
    end if;
  end if;

  -- Calculate total marks
  select coalesce(sum(marks), 0) into v_total_marks
  from public.exercise_questions
  where exercise_id = p_exercise_id;

  if v_total_marks <= 0 then
    raise exception 'This exercise has no questions configured';
  end if;

  -- Create attempt placeholder first
  insert into public.assessment_attempts (student_id, exercise_id, score, total_marks, percentage, passed)
  values (v_user_id, p_exercise_id, 0, v_total_marks, 0, false)
  returning id into v_attempt_id;

  -- Grade each question
  for v_q in
    select * from public.exercise_questions
    where exercise_id = p_exercise_id
    order by display_order asc, created_at asc
  loop
    v_student_ans := p_answers -> (v_q.id::text);
    v_is_correct := false;

    if v_student_ans is not null then
      if v_q.question_type = 'FILL_IN_BLANK' then
        -- Case-insensitive trimmed comparison
        v_is_correct := lower(trim(both '"' from v_student_ans::text)) =
                        lower(trim(both '"' from v_q.correct_answer::text));
      elsif v_q.question_type = 'MATCHING' then
        -- Compare JSONB object equality (key->value pairs)
        v_is_correct := (v_student_ans = v_q.correct_answer);
      else
        -- MULTIPLE_CHOICE or TRUE_FALSE
        v_is_correct := (v_student_ans = v_q.correct_answer)
          or (lower(trim(both '"' from v_student_ans::text)) = lower(trim(both '"' from v_q.correct_answer::text)));
      end if;
    end if;

    v_marks_awarded := case when v_is_correct then v_q.marks else 0 end;
    v_score := v_score + v_marks_awarded;

    insert into public.assessment_responses (attempt_id, question_id, student_answer, is_correct, marks_awarded)
    values (v_attempt_id, v_q.id, v_student_ans, v_is_correct, v_marks_awarded);

    v_feedback := v_feedback || jsonb_build_array(
      jsonb_build_object(
        'question_id', v_q.id,
        'question_text', v_q.question_text,
        'question_type', v_q.question_type,
        'student_answer', v_student_ans,
        'correct_answer', v_q.correct_answer,
        'is_correct', v_is_correct,
        'marks_awarded', v_marks_awarded,
        'max_marks', v_q.marks,
        'explanation', v_q.explanation
      )
    );
  end loop;

  v_percentage := round((v_score / v_total_marks) * 100.0, 2);
  v_passed := v_percentage >= v_exercise.passing_score;

  update public.assessment_attempts
  set score = v_score,
      total_marks = v_total_marks,
      percentage = v_percentage,
      passed = v_passed
  where id = v_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'exercise_id', p_exercise_id,
    'score', v_score,
    'total_marks', v_total_marks,
    'percentage', v_percentage,
    'passing_score', v_exercise.passing_score,
    'passed', v_passed,
    'responses', v_feedback
  );
end;
$$;

-- 3. Retrieve graded attempt details (only for the owning student or admin)
create or replace function public.get_attempt_details(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_attempt public.assessment_attempts%rowtype;
  v_exercise public.exercises%rowtype;
  v_responses jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_attempt
  from public.assessment_attempts
  where id = p_attempt_id;

  if not found then
    raise exception 'Attempt not found';
  end if;

  if v_attempt.student_id <> v_user_id and not public.is_admin() then
    raise exception 'Access denied';
  end if;

  select * into v_exercise
  from public.exercises
  where id = v_attempt.exercise_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'question_id', q.id,
        'question_text', q.question_text,
        'question_type', q.question_type,
        'student_answer', r.student_answer,
        'correct_answer', q.correct_answer,
        'is_correct', r.is_correct,
        'marks_awarded', r.marks_awarded,
        'max_marks', q.marks,
        'explanation', q.explanation
      )
      order by q.display_order asc, q.created_at asc
    ),
    '[]'::jsonb
  ) into v_responses
  from public.assessment_responses r
  join public.exercise_questions q on q.id = r.question_id
  where r.attempt_id = p_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt.id,
    'exercise_id', v_attempt.exercise_id,
    'exercise_title', v_exercise.title,
    'score', v_attempt.score,
    'total_marks', v_attempt.total_marks,
    'percentage', v_attempt.percentage,
    'passing_score', v_exercise.passing_score,
    'passed', v_attempt.passed,
    'submitted_at', v_attempt.submitted_at,
    'responses', v_responses
  );
end;
$$;
