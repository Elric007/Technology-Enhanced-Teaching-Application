-- seed.sql
-- Clearly labelled demonstration lesson & editable starter structure
-- NOTE: Per assignment requirements, the Part 1 lesson plan is configurable by the Admin.
-- Replace all demonstration text, objectives, media, and questions via the Admin Dashboard.

do $$
declare
  v_lesson_id uuid;
  v_engage_id uuid;
  v_explore_id uuid;
  v_explain_id uuid;
  v_elaborate_id uuid;
  v_evaluate_id uuid;
  v_obj1_id uuid;
  v_obj2_id uuid;
  v_practice_id uuid;
  v_assess_id uuid;
begin
  -- Insert demonstration lesson only if no lessons exist yet
  if not exists (select 1 from public.lessons) then
    insert into public.lessons (
      title,
      description,
      introduction,
      estimated_duration,
      status,
      is_featured,
      display_order
    )
    values (
      'English Language Learning — Demonstration Lesson',
      'A clearly labelled starter demonstration module showing how the 5E instructional model, media resources, interactive exercises, and assessments work together. Replace this content with your Part 1 lesson plan.',
      'Welcome to this demonstration lesson! This module illustrates the structure of our English Learning Portal. Follow the five 5E phases—Engage, Explore, Explain, Elaborate, and Evaluate—to preview audio, video, written materials, interactive practice, and graded assessment.',
      '45 mins',
      'published',
      true,
      1
    )
    returning id into v_lesson_id;

    -- Demonstration Learning Objectives
    insert into public.learning_objectives (lesson_id, objective_text, display_order)
    values (
      v_lesson_id,
      '[Demo Objective 1] Identify key ideas and context clues from spoken and written English texts.',
      1
    )
    returning id into v_obj1_id;

    insert into public.learning_objectives (lesson_id, objective_text, display_order)
    values (
      v_lesson_id,
      '[Demo Objective 2] Apply target vocabulary and expressions accurately in structured communication tasks.',
      2
    )
    returning id into v_obj2_id;

    -- 5E Phases
    insert into public.lesson_phases (lesson_id, phase_type, title, introduction, instructions, content, display_order)
    values (
      v_lesson_id,
      'ENGAGE',
      'Engage: Sparking Curiosity',
      'Begin by connecting the lesson theme to everyday experiences.',
      'Watch the introductory video or listen to the audio prompt below, then share your initial thoughts in the lesson discussion space.',
      'Prompt for learners (replaceable by Admin): Think of a recent situation where you needed to express an idea clearly in English. What made communication easy or challenging?',
      1
    )
    returning id into v_engage_id;

    insert into public.lesson_phases (lesson_id, phase_type, title, introduction, instructions, content, display_order)
    values (
      v_lesson_id,
      'EXPLORE',
      'Explore: Guided Discovery',
      'Examine authentic examples through audio and written materials.',
      'Listen to the audio resource and review the Learner Notes PDF to notice patterns in how ideas are structured.',
      'Guided discovery notes (replaceable by Admin): Pay attention to tone, transition words, and how speakers check for understanding.',
      2
    )
    returning id into v_explore_id;

    insert into public.lesson_phases (lesson_id, phase_type, title, introduction, instructions, content, display_order)
    values (
      v_lesson_id,
      'EXPLAIN',
      'Explain: Core Concepts & Language Focus',
      'Consolidate your understanding with clear explanations and rules.',
      'Read through the explanation summary and download the reference guide for future revision.',
      'Concept summary (replaceable by Admin): Clear English communication relies on audience awareness, appropriate register, and logical sequencing.',
      3
    )
    returning id into v_explain_id;

    insert into public.lesson_phases (lesson_id, phase_type, title, introduction, instructions, content, display_order)
    values (
      v_lesson_id,
      'ELABORATE',
      'Elaborate: Interactive Practice',
      'Apply what you have learned in low-stakes interactive activities.',
      'Complete the interactive practice exercise below. You will receive immediate feedback and explanations for each item.',
      'Practice instructions (replaceable by Admin): Take your time to review the explanation after submitting your answers.',
      4
    )
    returning id into v_elaborate_id;

    insert into public.lesson_phases (lesson_id, phase_type, title, introduction, instructions, content, display_order)
    values (
      v_lesson_id,
      'EVALUATE',
      'Evaluate: Formative Assessment & Reflection',
      'Check your mastery of the learning objectives.',
      'Complete the Lesson Check Assessment below. Your score and question-by-question feedback will be saved to your learning record.',
      'Submission & Reflection (replaceable by Admin): Review your feedback carefully and post any follow-up questions in the discussion forum.',
      5
    )
    returning id into v_evaluate_id;

    -- Sample Interactive Practice Exercise (ELABORATE)
    insert into public.exercises (
      lesson_id, phase_id, title, description, instructions,
      exercise_kind, passing_score, allow_retry, status
    )
    values (
      v_lesson_id,
      v_elaborate_id,
      'Demo Practice: Language & Comprehension Check',
      'A short interactive practice activity demonstrating multiple-choice, true/false, fill-in-the-blank, and matching items.',
      'Answer all questions below and click "Submit Answers" to view immediate feedback.',
      'PRACTICE',
      60,
      true,
      'published'
    )
    returning id into v_practice_id;

    insert into public.exercise_questions (
      exercise_id, question_text, question_type, options, correct_answer, explanation, marks, display_order
    )
    values
    (
      v_practice_id,
      '[Demo] Which 5E phase focuses on activating prior knowledge and sparking learner interest?',
      'MULTIPLE_CHOICE',
      '["Engage", "Explain", "Elaborate", "Evaluate"]'::jsonb,
      '"Engage"'::jsonb,
      'The Engage phase introduces the topic and connects it to learners'' prior experiences.',
      1,
      1
    ),
    (
      v_practice_id,
      '[Demo] True or False: Listening to an audio transcript alongside audio playback can support comprehension.',
      'TRUE_FALSE',
      '["True", "False"]'::jsonb,
      '"True"'::jsonb,
      'Providing transcripts improves accessibility and helps learners connect spoken and written forms.',
      1,
      2
    ),
    (
      v_practice_id,
      '[Demo] Complete the sentence: The 5E model consists of Engage, Explore, Explain, Elaborate, and ________.',
      'FILL_IN_BLANK',
      '[]'::jsonb,
      '"Evaluate"'::jsonb,
      'The fifth phase is Evaluate, where learners demonstrate understanding and receive feedback.',
      1,
      3
    );

    -- Sample Formative Assessment (EVALUATE)
    insert into public.exercises (
      lesson_id, phase_id, title, description, instructions,
      exercise_kind, passing_score, allow_retry, status
    )
    values (
      v_lesson_id,
      v_evaluate_id,
      'Demo Assessment: Lesson Mastery Quiz',
      'Demonstration formative assessment aligned with the lesson objectives. Replace with your actual assessment questions.',
      'Read each question carefully. Each question carries 1 mark. You need 60% or above to pass.',
      'ASSESSMENT',
      60,
      true,
      'published'
    )
    returning id into v_assess_id;

    insert into public.exercise_questions (
      exercise_id, question_text, question_type, options, correct_answer, explanation, marks, display_order
    )
    values
    (
      v_assess_id,
      '[Demo] What is the primary purpose of the Explore phase in a 5E lesson?',
      'MULTIPLE_CHOICE',
      '["To give learners hands-on discovery before formal explanation", "To grade the final exam", "To assign homework only", "To skip vocabulary practice"]'::jsonb,
      '"To give learners hands-on discovery before formal explanation"'::jsonb,
      'Explore allows learners to investigate examples and notice patterns before the teacher formalises concepts.',
      1,
      1
    ),
    (
      v_assess_id,
      '[Demo] Match each 5E phase to its primary learning purpose.',
      'MATCHING',
      '{"left": ["Engage", "Explain", "Evaluate"], "right": ["Spark curiosity", "Clarify core concepts", "Assess understanding"]}'::jsonb,
      '{"Engage": "Spark curiosity", "Explain": "Clarify core concepts", "Evaluate": "Assess understanding"}'::jsonb,
      'Engage sparks curiosity, Explain clarifies core concepts, and Evaluate assesses understanding.',
      2,
      2
    ),
    (
      v_assess_id,
      '[Demo] True or False: Formative assessments are designed to provide meaningful feedback that supports learning.',
      'TRUE_FALSE',
      '["True", "False"]'::jsonb,
      '"True"'::jsonb,
      'Formative assessment helps both learners and educators identify strengths and areas for improvement.',
      1,
      3
    );

    -- Sample Discussion Topic
    insert into public.discussion_topics (lesson_id, title, description, is_pinned)
    values (
      v_lesson_id,
      '[Demo Discussion] Reflections on Today''s Lesson',
      'Share one key takeaway from this lesson or ask a question for your peers and instructor.',
      true
    );
  end if;
end $$;
