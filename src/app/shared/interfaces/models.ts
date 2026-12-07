export type UserRole = 'admin' | 'student' | 'lecturer';
export type PublishStatus = 'draft' | 'published' | 'archived';
export type PhaseType = 'ENGAGE' | 'EXPLORE' | 'EXPLAIN' | 'ELABORATE' | 'EVALUATE';
export type ResourceType = 'AUDIO' | 'VIDEO' | 'DOCUMENT';
export type ExerciseKind = 'PRACTICE' | 'ASSESSMENT';
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_BLANK' | 'MATCHING';
export type CompletionStatus = 'not_started' | 'in_progress' | 'completed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  introduction: string;
  estimated_duration: string;
  status: PublishStatus;
  is_featured: boolean;
  display_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface LearningObjective {
  id: string;
  lesson_id: string;
  objective_text: string;
  display_order: number;
  created_at?: string;
}

export interface LessonPhase {
  id: string;
  lesson_id: string;
  phase_type: PhaseType;
  title: string;
  introduction: string;
  instructions: string;
  content: string;
  display_order: number;
}

export interface LearningResource {
  id: string;
  lesson_id: string;
  phase_id: string | null;
  objective_id: string | null;
  title: string;
  description: string;
  instructions: string;
  resource_type: ResourceType;
  document_category: string | null;
  storage_path: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  transcript: string | null;
  transcript_path: string | null;
  captions_path: string | null;
  attribution: string | null;
  display_order: number;
  status: PublishStatus;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  lesson_id: string;
  phase_id: string | null;
  title: string;
  description: string;
  instructions: string;
  exercise_kind: ExerciseKind;
  passing_score: number;
  allow_retry: boolean;
  status: PublishStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchingOptions {
  left: string[];
  right: string[];
}

export interface ExerciseQuestion {
  id: string;
  exercise_id: string;
  question_text: string;
  question_type: QuestionType;
  options: string[] | MatchingOptions;
  correct_answer: unknown;
  explanation: string;
  marks: number;
  display_order: number;
}

export interface StudentExerciseQuestion {
  id: string;
  exercise_id: string;
  question_text: string;
  question_type: QuestionType;
  options: string[] | MatchingOptions;
  marks: number;
  display_order: number;
}

export interface AssessmentAttempt {
  id: string;
  student_id: string;
  exercise_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  submitted_at: string;
  exercises?: {
    title: string;
    exercise_kind: ExerciseKind;
    lesson_id: string;
  };
  profiles?: {
    full_name: string;
    email: string;
  };
}

export interface AttemptResponseDetail {
  question_id: string;
  question_text: string;
  question_type: QuestionType;
  student_answer: unknown;
  correct_answer: unknown;
  is_correct: boolean;
  marks_awarded: number;
  max_marks: number;
  explanation: string;
}

export interface AssessmentSubmissionResult {
  attempt_id: string;
  exercise_id: string;
  exercise_title?: string;
  score: number;
  total_marks: number;
  percentage: number;
  passing_score: number;
  passed: boolean;
  submitted_at?: string;
  responses: AttemptResponseDetail[];
}

export interface DiscussionTopic {
  id: string;
  lesson_id: string | null;
  title: string;
  description: string;
  is_pinned: boolean;
  is_locked: boolean;
  created_by: string | null;
  created_at: string;
  lessons?: {
    title: string;
  } | null;
}

export interface DiscussionPost {
  id: string;
  topic_id: string;
  user_id: string;
  parent_post_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
    role: UserRole;
  };
}

export interface LearnerProgress {
  id: string;
  student_id: string;
  lesson_id: string;
  phase_id: string;
  completion_status: CompletionStatus;
  completed_at: string | null;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}
