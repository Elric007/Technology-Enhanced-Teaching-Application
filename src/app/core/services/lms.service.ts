import { Injectable, inject } from '@angular/core';
import {
  AssessmentAttempt,
  AssessmentSubmissionResult,
  CompletionStatus,
  DiscussionPost,
  DiscussionTopic,
  Exercise,
  ExerciseQuestion,
  LearnerProgress,
  LearningObjective,
  LearningResource,
  Lesson,
  LessonPhase,
  PhaseType,
  Profile,
  PublishStatus,
  ResourceType,
  StudentExerciseQuestion,
} from '../../shared/interfaces/models';
import { AuthService } from '../auth/auth.service';
import { SupabaseService } from './supabase.service';

export const PHASE_ORDER: PhaseType[] = ['ENGAGE', 'EXPLORE', 'EXPLAIN', 'ELABORATE', 'EVALUATE'];

export const MAX_MEDIA_FILE_BYTES = 100 * 1024 * 1024; // 100 MB

export const ALLOWED_MIME_TYPES: Record<ResourceType, string[]> = {
  AUDIO: ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/x-m4a', 'audio/aac'],
  VIDEO: ['video/mp4', 'video/webm'],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

@Injectable({
  providedIn: 'root',
})
export class LmsService {
  private readonly supabase = inject(SupabaseService);
  private readonly auth = inject(AuthService);

  private get db() {
    return this.supabase.client;
  }

  // ==================== LESSONS ====================

  async getLessons(onlyPublished = false): Promise<Lesson[]> {
    let query = this.db
      .from('lessons')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (onlyPublished) {
      query = query.eq('status', 'published');
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Lesson[];
  }

  async getLessonById(id: string): Promise<Lesson> {
    const { data, error } = await this.db.from('lessons').select('*').eq('id', id).single();
    if (error) throw error;
    return data as Lesson;
  }

  async createLesson(payload: Partial<Lesson>): Promise<Lesson> {
    const uid = this.auth.user()?.id ?? null;
    const { data, error } = await this.db
      .from('lessons')
      .insert({
        title: payload.title,
        description: payload.description ?? '',
        introduction: payload.introduction ?? '',
        estimated_duration: payload.estimated_duration ?? '45 mins',
        status: payload.status ?? 'draft',
        is_featured: payload.is_featured ?? false,
        display_order: payload.display_order ?? 1,
        created_by: uid,
      })
      .select()
      .single();

    if (error) throw error;
    const lesson = data as Lesson;

    // Automatically scaffold the 5E instructional phases for the new lesson
    const defaultPhases = PHASE_ORDER.map((phaseType, index) => ({
      lesson_id: lesson.id,
      phase_type: phaseType,
      title: `${phaseType.charAt(0) + phaseType.slice(1).toLowerCase()} Phase`,
      introduction: '',
      instructions: '',
      content: '',
      display_order: index + 1,
    }));

    const { error: phaseError } = await this.db.from('lesson_phases').insert(defaultPhases);
    if (phaseError) throw phaseError;

    return lesson;
  }

  async updateLesson(id: string, payload: Partial<Lesson>): Promise<Lesson> {
    const { data, error } = await this.db
      .from('lessons')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Lesson;
  }

  async deleteLesson(id: string): Promise<void> {
    const { error } = await this.db.from('lessons').delete().eq('id', id);
    if (error) throw error;
  }

  // ==================== LEARNING OBJECTIVES ====================

  async getObjectives(lessonId: string): Promise<LearningObjective[]> {
    const { data, error } = await this.db
      .from('learning_objectives')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('display_order', { ascending: true });
    if (error) throw error;
    return (data ?? []) as LearningObjective[];
  }

  async createObjective(
    lessonId: string,
    objectiveText: string,
    displayOrder = 1
  ): Promise<LearningObjective> {
    const { data, error } = await this.db
      .from('learning_objectives')
      .insert({
        lesson_id: lessonId,
        objective_text: objectiveText,
        display_order: displayOrder,
      })
      .select()
      .single();
    if (error) throw error;
    return data as LearningObjective;
  }

  async deleteObjective(id: string): Promise<void> {
    const { error } = await this.db.from('learning_objectives').delete().eq('id', id);
    if (error) throw error;
  }

  // ==================== 5E PHASES ====================

  async getPhases(lessonId: string): Promise<LessonPhase[]> {
    const { data, error } = await this.db
      .from('lesson_phases')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('display_order', { ascending: true });
    if (error) throw error;
    return (data ?? []) as LessonPhase[];
  }

  async upsertPhase(phase: Partial<LessonPhase> & { lesson_id: string; phase_type: PhaseType }): Promise<LessonPhase> {
    const { data, error } = await this.db
      .from('lesson_phases')
      .upsert(
        {
          id: phase.id,
          lesson_id: phase.lesson_id,
          phase_type: phase.phase_type,
          title: phase.title ?? phase.phase_type,
          introduction: phase.introduction ?? '',
          instructions: phase.instructions ?? '',
          content: phase.content ?? '',
          display_order: phase.display_order ?? PHASE_ORDER.indexOf(phase.phase_type) + 1,
        },
        { onConflict: 'lesson_id,phase_type' }
      )
      .select()
      .single();
    if (error) throw error;
    return data as LessonPhase;
  }

  // ==================== LEARNING RESOURCES & STORAGE ====================

  validateMediaFile(file: File, type: ResourceType): string | null {
    if (file.size > MAX_MEDIA_FILE_BYTES) {
      return `File exceeds the 100 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`;
    }
    const allowed = ALLOWED_MIME_TYPES[type];
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const extAllowed: Record<ResourceType, string[]> = {
      AUDIO: ['mp3', 'wav', 'm4a', 'aac'],
      VIDEO: ['mp4', 'webm'],
      DOCUMENT: ['pdf', 'doc', 'docx'],
    };

    if (!allowed.includes(file.type) && !extAllowed[type].includes(ext)) {
      return `Unsupported file format for ${type}. Allowed: ${extAllowed[type].join(', ').toUpperCase()}.`;
    }
    return null;
  }

  async getResources(filters?: {
    lessonId?: string;
    phaseId?: string;
    resourceType?: ResourceType;
    onlyPublished?: boolean;
  }): Promise<LearningResource[]> {
    let query = this.db
      .from('learning_resources')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (filters?.lessonId) query = query.eq('lesson_id', filters.lessonId);
    if (filters?.phaseId) query = query.eq('phase_id', filters.phaseId);
    if (filters?.resourceType) query = query.eq('resource_type', filters.resourceType);
    if (filters?.onlyPublished) query = query.eq('status', 'published');

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as LearningResource[];
  }

  async uploadAndCreateResource(params: {
    file: File;
    captionsFile?: File | null;
    lesson_id: string;
    phase_id: string | null;
    objective_id: string | null;
    title: string;
    description: string;
    instructions: string;
    resource_type: ResourceType;
    document_category?: string | null;
    transcript?: string | null;
    attribution?: string | null;
    display_order: number;
    status: PublishStatus;
    onProgress?: (pct: number) => void;
  }): Promise<LearningResource> {
    const validationErr = this.validateMediaFile(params.file, params.resource_type);
    if (validationErr) throw new Error(validationErr);

    params.onProgress?.(15);

    const sanitizedName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const folder = params.resource_type.toLowerCase();
    const storagePath = `${folder}/${params.lesson_id}/${Date.now()}_${sanitizedName}`;

    const { error: uploadError } = await this.db.storage
      .from('learning-media')
      .upload(storagePath, params.file, {
        cacheControl: '3600',
        upsert: false,
        contentType: params.file.type || undefined,
      });

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    params.onProgress?.(70);

    let captionsPath: string | null = null;
    if (params.captionsFile) {
      const capName = params.captionsFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      captionsPath = `captions/${params.lesson_id}/${Date.now()}_${capName}`;
      const { error: capErr } = await this.db.storage
        .from('learning-media')
        .upload(captionsPath, params.captionsFile, {
          contentType: 'text/vtt',
          upsert: false,
        });
      if (capErr) {
        // Rollback primary file if captions upload fails
        await this.db.storage.from('learning-media').remove([storagePath]);
        throw new Error(`Captions upload failed: ${capErr.message}`);
      }
    }

    params.onProgress?.(85);

    const uid = this.auth.user()?.id ?? null;
    const { data, error: dbError } = await this.db
      .from('learning_resources')
      .insert({
        lesson_id: params.lesson_id,
        phase_id: params.phase_id,
        objective_id: params.objective_id,
        title: params.title,
        description: params.description,
        instructions: params.instructions,
        resource_type: params.resource_type,
        document_category: params.document_category ?? null,
        storage_path: storagePath,
        original_filename: params.file.name,
        mime_type: params.file.type || 'application/octet-stream',
        file_size: params.file.size,
        transcript: params.transcript ?? null,
        captions_path: captionsPath,
        attribution: params.attribution ?? null,
        display_order: params.display_order,
        status: params.status,
        uploaded_by: uid,
      })
      .select()
      .single();

    if (dbError) {
      // Clean up orphaned storage objects
      const toRemove = captionsPath ? [storagePath, captionsPath] : [storagePath];
      await this.db.storage.from('learning-media').remove(toRemove);
      throw new Error(`Database save failed: ${dbError.message}`);
    }

    params.onProgress?.(100);
    return data as LearningResource;
  }

  async updateResourceMetadata(id: string, payload: Partial<LearningResource>): Promise<LearningResource> {
    const { data, error } = await this.db
      .from('learning_resources')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as LearningResource;
  }

  async replaceResourceFile(resource: LearningResource, newFile: File): Promise<LearningResource> {
    const validationErr = this.validateMediaFile(newFile, resource.resource_type);
    if (validationErr) throw new Error(validationErr);

    const sanitizedName = newFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const folder = resource.resource_type.toLowerCase();
    const newPath = `${folder}/${resource.lesson_id}/${Date.now()}_${sanitizedName}`;

    const { error: uploadError } = await this.db.storage
      .from('learning-media')
      .upload(newPath, newFile, {
        contentType: newFile.type || undefined,
      });

    if (uploadError) throw new Error(`File upload failed: ${uploadError.message}`);

    const { data, error: dbError } = await this.db
      .from('learning_resources')
      .update({
        storage_path: newPath,
        original_filename: newFile.name,
        mime_type: newFile.type || 'application/octet-stream',
        file_size: newFile.size,
      })
      .eq('id', resource.id)
      .select()
      .single();

    if (dbError) {
      await this.db.storage.from('learning-media').remove([newPath]);
      throw dbError;
    }

    if (resource.storage_path) {
      await this.db.storage.from('learning-media').remove([resource.storage_path]);
    }

    return data as LearningResource;
  }

  async deleteResource(resource: LearningResource): Promise<void> {
    const { error } = await this.db.from('learning_resources').delete().eq('id', resource.id);
    if (error) throw error;

    const paths = [resource.storage_path, resource.captions_path].filter(Boolean) as string[];
    if (paths.length > 0) {
      await this.db.storage.from('learning-media').remove(paths);
    }
  }

  async getSignedUrl(storagePath: string, expiresInSeconds = 3600): Promise<string> {
    const { data, error } = await this.db.storage
      .from('learning-media')
      .createSignedUrl(storagePath, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw new Error(error?.message ?? 'Unable to generate signed media URL');
    }
    return data.signedUrl;
  }

  // ==================== EXERCISES & ASSESSMENTS ====================

  async getExercises(filters?: {
    lessonId?: string;
    phaseId?: string;
    onlyPublished?: boolean;
  }): Promise<Exercise[]> {
    let query = this.db
      .from('exercises')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.lessonId) query = query.eq('lesson_id', filters.lessonId);
    if (filters?.phaseId) query = query.eq('phase_id', filters.phaseId);
    if (filters?.onlyPublished) query = query.eq('status', 'published');

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Exercise[];
  }

  async getExerciseById(id: string): Promise<Exercise> {
    const { data, error } = await this.db.from('exercises').select('*').eq('id', id).single();
    if (error) throw error;
    return data as Exercise;
  }

  async createExercise(payload: Partial<Exercise>): Promise<Exercise> {
    const uid = this.auth.user()?.id ?? null;
    const { data, error } = await this.db
      .from('exercises')
      .insert({
        lesson_id: payload.lesson_id,
        phase_id: payload.phase_id ?? null,
        title: payload.title,
        description: payload.description ?? '',
        instructions: payload.instructions ?? '',
        exercise_kind: payload.exercise_kind ?? 'PRACTICE',
        passing_score: payload.passing_score ?? 60,
        allow_retry: payload.allow_retry ?? true,
        status: payload.status ?? 'draft',
        created_by: uid,
      })
      .select()
      .single();
    if (error) throw error;
    return data as Exercise;
  }

  async updateExercise(id: string, payload: Partial<Exercise>): Promise<Exercise> {
    const { data, error } = await this.db
      .from('exercises')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Exercise;
  }

  async deleteExercise(id: string): Promise<void> {
    const { error } = await this.db.from('exercises').delete().eq('id', id);
    if (error) throw error;
  }

  // Admin only: full question rows including answer keys
  async getAdminQuestions(exerciseId: string): Promise<ExerciseQuestion[]> {
    const { data, error } = await this.db
      .from('exercise_questions')
      .select('*')
      .eq('exercise_id', exerciseId)
      .order('display_order', { ascending: true });
    if (error) throw error;
    return (data ?? []) as ExerciseQuestion[];
  }

  async upsertQuestion(question: Partial<ExerciseQuestion>): Promise<ExerciseQuestion> {
    const { data, error } = await this.db
      .from('exercise_questions')
      .upsert(question)
      .select()
      .single();
    if (error) throw error;
    return data as ExerciseQuestion;
  }

  async deleteQuestion(id: string): Promise<void> {
    const { error } = await this.db.from('exercise_questions').delete().eq('id', id);
    if (error) throw error;
  }

  // Student safe RPC: omits correct_answer & explanation
  async getStudentQuestions(exerciseId: string): Promise<StudentExerciseQuestion[]> {
    const { data, error } = await this.db.rpc('get_exercise_questions', {
      p_exercise_id: exerciseId,
    });
    if (error) throw error;
    return (data ?? []) as StudentExerciseQuestion[];
  }

  // Server-side grading RPC
  async submitAssessment(
    exerciseId: string,
    answers: Record<string, unknown>
  ): Promise<AssessmentSubmissionResult> {
    const { data, error } = await this.db.rpc('submit_assessment', {
      p_exercise_id: exerciseId,
      p_answers: answers,
    });
    if (error) throw error;
    return data as AssessmentSubmissionResult;
  }

  async getAttemptDetails(attemptId: string): Promise<AssessmentSubmissionResult> {
    const { data, error } = await this.db.rpc('get_attempt_details', {
      p_attempt_id: attemptId,
    });
    if (error) throw error;
    return data as AssessmentSubmissionResult;
  }

  async getMyAttempts(exerciseId?: string): Promise<AssessmentAttempt[]> {
    const uid = this.auth.user()?.id;
    if (!uid) return [];

    let query = this.db
      .from('assessment_attempts')
      .select('*, exercises(title, exercise_kind, lesson_id)')
      .eq('student_id', uid)
      .order('submitted_at', { ascending: false });

    if (exerciseId) {
      query = query.eq('exercise_id', exerciseId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as AssessmentAttempt[];
  }

  async getAllAttemptsAdmin(): Promise<AssessmentAttempt[]> {
    const { data, error } = await this.db
      .from('assessment_attempts')
      .select('*, exercises(title, exercise_kind, lesson_id), profiles(full_name, email)')
      .order('submitted_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as AssessmentAttempt[];
  }

  // ==================== DISCUSSIONS ====================

  async getDiscussionTopics(lessonId?: string): Promise<DiscussionTopic[]> {
    let query = this.db
      .from('discussion_topics')
      .select('*, lessons(title)')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });

    if (lessonId) {
      query = query.eq('lesson_id', lessonId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as DiscussionTopic[];
  }

  async createDiscussionTopic(payload: {
    lesson_id: string | null;
    title: string;
    description: string;
    is_pinned?: boolean;
  }): Promise<DiscussionTopic> {
    const uid = this.auth.user()?.id ?? null;
    const { data, error } = await this.db
      .from('discussion_topics')
      .insert({
        ...payload,
        created_by: uid,
      })
      .select()
      .single();
    if (error) throw error;
    return data as DiscussionTopic;
  }

  async updateDiscussionTopic(id: string, payload: Partial<DiscussionTopic>): Promise<void> {
    const { error } = await this.db.from('discussion_topics').update(payload).eq('id', id);
    if (error) throw error;
  }

  async deleteDiscussionTopic(id: string): Promise<void> {
    const { error } = await this.db.from('discussion_topics').delete().eq('id', id);
    if (error) throw error;
  }

  async getDiscussionPosts(topicId: string): Promise<DiscussionPost[]> {
    const { data, error } = await this.db
      .from('discussion_posts')
      .select('*, profiles(full_name, role)')
      .eq('topic_id', topicId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as DiscussionPost[];
  }

  async createDiscussionPost(
    topicId: string,
    content: string,
    parentPostId: string | null = null
  ): Promise<DiscussionPost> {
    const uid = this.auth.user()?.id;
    if (!uid) throw new Error('Authentication required');

    const { data, error } = await this.db
      .from('discussion_posts')
      .insert({
        topic_id: topicId,
        user_id: uid,
        parent_post_id: parentPostId,
        content: content.trim(),
      })
      .select('*, profiles(full_name, role)')
      .single();
    if (error) throw error;
    return data as DiscussionPost;
  }

  async deleteDiscussionPost(postId: string): Promise<void> {
    const { error } = await this.db.from('discussion_posts').delete().eq('id', postId);
    if (error) throw error;
  }

  // ==================== LEARNER PROGRESS ====================

  async getMyProgress(lessonId?: string): Promise<LearnerProgress[]> {
    const uid = this.auth.user()?.id;
    if (!uid) return [];

    let query = this.db.from('learner_progress').select('*').eq('student_id', uid);
    if (lessonId) {
      query = query.eq('lesson_id', lessonId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as LearnerProgress[];
  }

  async setPhaseProgress(
    lessonId: string,
    phaseId: string,
    status: CompletionStatus
  ): Promise<LearnerProgress> {
    const uid = this.auth.user()?.id;
    if (!uid) throw new Error('Authentication required');

    const { data, error } = await this.db
      .from('learner_progress')
      .upsert(
        {
          student_id: uid,
          lesson_id: lessonId,
          phase_id: phaseId,
          completion_status: status,
          completed_at: status === 'completed' ? new Date().toISOString() : null,
        },
        { onConflict: 'student_id,phase_id' }
      )
      .select()
      .single();
    if (error) throw error;
    return data as LearnerProgress;
  }

  // ==================== ADMIN OVERVIEW & PROFILES ====================

  async getAllProfiles(): Promise<Profile[]> {
    const { data, error } = await this.db
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Profile[];
  }
}
