import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  Exercise,
  ExerciseKind,
  ExerciseQuestion,
  Lesson,
  LessonPhase,
  PublishStatus,
  QuestionType,
} from '../../../shared/interfaces/models';
import { LucidePlus, LucideTrash2, LucideSave } from "@lucide/angular";

@Component({
  selector: 'app-admin-exercises',
  standalone: true,
  imports: [FormsModule, LucidePlus, LucideTrash2, LucideSave],
  template: `
    <div class="admin-exercises">
      <header class="page-head-row">
        <div>
          <h1 class="editorial-heading">Exercises &amp; Assessments</h1>
          <p class="page-subtitle">
            Create interactive activities and graded assessments with automated feedback.
          </p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" (click)="startNewExercise()">
          <svg lucidePlus [size]="16" ></svg>
          New Exercise / Quiz
        </button>
      </header>

      <div class="ex-layout">
        <!-- List -->
        <aside class="ex-list">
          @for (ex of exercises(); track ex.id) {
            <button
              type="button"
              class="card ex-nav-item"
              [class.active]="selectedExercise()?.id === ex.id"
              (click)="selectExercise(ex)"
            >
              <div style="display: flex; gap: 4px; flex-wrap: wrap;">
                <span
                  class="badge"
                  [class]="ex.exercise_kind === 'ASSESSMENT' ? 'badge--terracotta' : 'badge--sage'"
                >
                  {{ ex.exercise_kind }}
                </span>
                <span
                  class="badge"
                  [class]="ex.status === 'published' ? 'badge--success' : 'badge--warning'"
                >
                  {{ ex.status }}
                </span>
              </div>
              <strong>{{ ex.title }}</strong>
            </button>
          } @empty {
            <div class="card card--cream">
              <p style="font-size: 0.9rem; color: var(--color-muted);">No exercises created yet.</p>
            </div>
          }
        </aside>

        <!-- Editor -->
        <section class="ex-editor">
          @if (editingExercise()) {
            <div class="card">
              <div class="card-head">
                <h2 class="editorial-heading" style="font-size: 1.2rem;">
                  {{ editingExercise()!.id ? 'Edit Activity' : 'Create New Activity' }}
                </h2>
                @if (editingExercise()!.id) {
                  <button
                    type="button"
                    class="btn btn--danger btn--sm"
                    (click)="deleteExercise(editingExercise()!.id!)"
                  >
                    <svg lucideTrash2 [size]="15" ></svg>
                    Delete
                  </button>
                }
              </div>

              <form (ngSubmit)="saveExercise()">
                <div class="form-group">
                  <label class="form-label" for="eTitle">Title <span class="required">*</span></label>
                  <input
                    id="eTitle"
                    name="eTitle"
                    type="text"
                    class="form-control"
                    [(ngModel)]="exForm.title"
                    required
                  />
                </div>

                <div class="form-row-2">
                  <div class="form-group">
                    <label class="form-label" for="eLesson">Lesson <span class="required">*</span></label>
                    <select
                      id="eLesson"
                      name="eLesson"
                      class="form-control"
                      [(ngModel)]="exForm.lesson_id"
                      (ngModelChange)="onLessonChange($event)"
                    >
                      @for (l of lessons(); track l.id) {
                        <option [value]="l.id">{{ l.title }}</option>
                      }
                    </select>
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="ePhase">5E Phase</label>
                    <select
                      id="ePhase"
                      name="ePhase"
                      class="form-control"
                      [(ngModel)]="exForm.phase_id"
                    >
                      <option value="">General</option>
                      @for (p of phases(); track p.id) {
                        <option [value]="p.id">{{ p.phase_type }} — {{ p.title }}</option>
                      }
                    </select>
                  </div>
                </div>

                <div class="form-row-3">
                  <div class="form-group">
                    <label class="form-label" for="eKind">Type</label>
                    <select
                      id="eKind"
                      name="eKind"
                      class="form-control"
                      [(ngModel)]="exForm.exercise_kind"
                    >
                      <option value="PRACTICE">Practice Exercise</option>
                      <option value="ASSESSMENT">Formative/Summative Assessment</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="ePass">Passing Score (%)</label>
                    <input
                      id="ePass"
                      name="ePass"
                      type="number"
                      min="0"
                      max="100"
                      class="form-control"
                      [(ngModel)]="exForm.passing_score"
                    />
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="eStatus">Status</label>
                    <select
                      id="eStatus"
                      name="eStatus"
                      class="form-control"
                      [(ngModel)]="exForm.status"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="eDesc">Description</label>
                  <textarea
                    id="eDesc"
                    name="eDesc"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="exForm.description"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label class="form-label" for="eInstr">Learner Instructions</label>
                  <textarea
                    id="eInstr"
                    name="eInstr"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="exForm.instructions"
                  ></textarea>
                </div>

                <label class="checkbox-row">
                  <input type="checkbox" name="eRetry" [(ngModel)]="exForm.allow_retry" />
                  <span>Allow learners to retry this activity</span>
                </label>

                <div style="display: flex; justify-content: flex-end; margin-top: var(--space-3);">
                  <button type="submit" class="btn btn--primary btn--sm" [disabled]="savingEx()">
                    <svg lucideSave [size]="16" ></svg>
                    {{ savingEx() ? 'Saving...' : 'Save Activity' }}
                  </button>
                </div>
              </form>
            </div>
          }

          @if (selectedExercise()) {
            <!-- Questions Manager -->
            <div class="card">
              <h3 class="editorial-heading" style="font-size: 1.15rem; margin-bottom: var(--space-3);">
                Questions ({{ questions().length }})
              </h3>

              <div class="q-list">
                @for (q of questions(); track q.id; let idx = $index) {
                  <div class="q-item">
                    <div class="q-item__head">
                      <div>
                        <span class="badge badge--cream">{{ q.question_type }}</span>
                        <span class="badge badge--sage" style="margin-left: 4px;">
                          {{ q.marks }} {{ q.marks === 1 ? 'mark' : 'marks' }}
                        </span>
                      </div>
                      <button
                        type="button"
                        class="btn btn--ghost btn--sm"
                        (click)="deleteQuestion(q.id)"
                      >
                        <svg lucideTrash2 [size]="15" ></svg>
                      </button>
                    </div>
                    <p style="font-weight: 500; margin-top: 4px;">{{ idx + 1 }}. {{ q.question_text }}</p>
                    <p style="font-size: 0.82rem; color: var(--color-muted);">
                      Explanation: {{ q.explanation || 'None' }}
                    </p>
                  </div>
                }
              </div>

              <!-- Add New Question -->
              <form (ngSubmit)="addQuestion()" class="add-q-box">
                <h4 class="editorial-heading" style="font-size: 1.05rem; margin-bottom: var(--space-3);">
                  Add Question
                </h4>

                <div class="form-row-2">
                  <div class="form-group">
                    <label class="form-label" for="qType">Question Type</label>
                    <select
                      id="qType"
                      name="qType"
                      class="form-control"
                      [(ngModel)]="qForm.question_type"
                    >
                      <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                      <option value="TRUE_FALSE">True / False</option>
                      <option value="FILL_IN_BLANK">Fill in the Blank</option>
                      <option value="MATCHING">Matching Pairs</option>
                    </select>
                  </div>

                  <div class="form-group">
                    <label class="form-label" for="qMarks">Marks</label>
                    <input
                      id="qMarks"
                      name="qMarks"
                      type="number"
                      min="1"
                      class="form-control"
                      [(ngModel)]="qForm.marks"
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="qText">Question Prompt <span class="required">*</span></label>
                  <textarea
                    id="qText"
                    name="qText"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="qForm.question_text"
                    required
                  ></textarea>
                </div>

                @if (qForm.question_type === 'MULTIPLE_CHOICE') {
                  <div class="form-group">
                    <label class="form-label" for="qOpts">Options (one per line)</label>
                    <textarea
                      id="qOpts"
                      name="qOpts"
                      class="form-control"
                      rows="4"
                      [(ngModel)]="qForm.optionsText"
                      placeholder="Option A&#10;Option B&#10;Option C&#10;Option D"
                    ></textarea>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="qCorrectMcq">Exact Correct Option</label>
                    <input
                      id="qCorrectMcq"
                      name="qCorrectMcq"
                      type="text"
                      class="form-control"
                      [(ngModel)]="qForm.correctText"
                      placeholder="Must match one option above"
                    />
                  </div>
                } @else if (qForm.question_type === 'TRUE_FALSE') {
                  <div class="form-group">
                    <label class="form-label" for="qCorrectTf">Correct Answer</label>
                    <select
                      id="qCorrectTf"
                      name="qCorrectTf"
                      class="form-control"
                      [(ngModel)]="qForm.correctTf"
                    >
                      <option value="True">True</option>
                      <option value="False">False</option>
                    </select>
                  </div>
                } @else if (qForm.question_type === 'FILL_IN_BLANK') {
                  <div class="form-group">
                    <label class="form-label" for="qCorrectBlank">Correct Answer (case-insensitive)</label>
                    <input
                      id="qCorrectBlank"
                      name="qCorrectBlank"
                      type="text"
                      class="form-control"
                      [(ngModel)]="qForm.correctText"
                    />
                  </div>
                } @else if (qForm.question_type === 'MATCHING') {
                  <div class="form-group">
                    <label class="form-label" for="qMatch">
                      Matching Pairs (one pair per line: <code>Left = Right</code>)
                    </label>
                    <textarea
                      id="qMatch"
                      name="qMatch"
                      class="form-control"
                      rows="3"
                      [(ngModel)]="qForm.matchingText"
                      placeholder="Engage = Spark curiosity&#10;Explain = Clarify core concepts"
                    ></textarea>
                  </div>
                }

                <div class="form-group">
                  <label class="form-label" for="qExp">Feedback / Explanation (shown after submission)</label>
                  <textarea
                    id="qExp"
                    name="qExp"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="qForm.explanation"
                  ></textarea>
                </div>

                <button type="submit" class="btn btn--sage btn--sm" [disabled]="savingQ()">
                  <svg lucidePlus [size]="15" ></svg>
                  {{ savingQ() ? 'Adding...' : 'Add Question' }}
                </button>
              </form>
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .admin-exercises {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .page-head-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);

      h1 {
        font-size: 1.65rem;
      }
    }

    .page-subtitle {
      color: var(--color-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }

    .ex-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-5);

      @media (min-width: 900px) {
        grid-template-columns: 280px 1fr;
        align-items: start;
      }
    }

    .ex-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .ex-nav-item {
      text-align: left;
      cursor: pointer;
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-family: var(--font-sans);

      &.active {
        border-color: var(--color-forest);
        background: var(--color-cream);
      }
    }

    .ex-editor {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-4);
    }

    .form-row-2,
    .form-row-3 {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-3);

      @media (min-width: 600px) {
        grid-template-columns: 1fr 1fr;
      }
    }

    .form-row-3 {
      @media (min-width: 720px) {
        grid-template-columns: repeat(3, 1fr);
      }
    }

    .checkbox-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      cursor: pointer;
    }

    .q-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin-bottom: var(--space-5);
    }

    .q-item {
      padding: var(--space-3);
      background: var(--color-ivory);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
    }

    .q-item__head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .add-q-box {
      padding: var(--space-4);
      background: var(--color-cream);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
    }
  `,
})
export class AdminExercisesComponent implements OnInit {
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly lessons = signal<Lesson[]>([]);
  readonly phases = signal<LessonPhase[]>([]);
  readonly exercises = signal<Exercise[]>([]);
  readonly selectedExercise = signal<Exercise | null>(null);
  readonly editingExercise = signal<Partial<Exercise> | null>(null);
  readonly questions = signal<ExerciseQuestion[]>([]);

  readonly savingEx = signal(false);
  readonly savingQ = signal(false);

  exForm: {
    title: string;
    lesson_id: string;
    phase_id: string;
    exercise_kind: ExerciseKind;
    passing_score: number;
    allow_retry: boolean;
    status: PublishStatus;
    description: string;
    instructions: string;
  } = {
    title: '',
    lesson_id: '',
    phase_id: '',
    exercise_kind: 'PRACTICE',
    passing_score: 60,
    allow_retry: true,
    status: 'published',
    description: '',
    instructions: '',
  };

  qForm: {
    question_type: QuestionType;
    question_text: string;
    optionsText: string;
    correctText: string;
    correctTf: 'True' | 'False';
    matchingText: string;
    explanation: string;
    marks: number;
  } = {
    question_type: 'MULTIPLE_CHOICE',
    question_text: '',
    optionsText: '',
    correctText: '',
    correctTf: 'True',
    matchingText: '',
    explanation: '',
    marks: 1,
  };

  async ngOnInit(): Promise<void> {
    const [lessons, exercises] = await Promise.all([
      this.lms.getLessons(false),
      this.lms.getExercises(),
    ]);
    this.lessons.set(lessons);
    this.exercises.set(exercises);

    if (exercises.length > 0) {
      await this.selectExercise(exercises[0]);
    } else if (lessons.length > 0) {
      this.startNewExercise();
    }
  }

  async onLessonChange(lessonId: string): Promise<void> {
    if (!lessonId) {
      this.phases.set([]);
      return;
    }
    this.phases.set(await this.lms.getPhases(lessonId));
  }

  startNewExercise(): void {
    this.selectedExercise.set(null);
    this.editingExercise.set({});
    const firstLessonId = this.lessons()[0]?.id ?? '';
    this.exForm = {
      title: '',
      lesson_id: firstLessonId,
      phase_id: '',
      exercise_kind: 'PRACTICE',
      passing_score: 60,
      allow_retry: true,
      status: 'published',
      description: '',
      instructions: '',
    };
    if (firstLessonId) this.onLessonChange(firstLessonId);
  }

  async selectExercise(ex: Exercise): Promise<void> {
    this.selectedExercise.set(ex);
    this.editingExercise.set(ex);
    this.exForm = {
      title: ex.title,
      lesson_id: ex.lesson_id,
      phase_id: ex.phase_id ?? '',
      exercise_kind: ex.exercise_kind,
      passing_score: ex.passing_score,
      allow_retry: ex.allow_retry,
      status: ex.status,
      description: ex.description,
      instructions: ex.instructions,
    };
    await this.onLessonChange(ex.lesson_id);
    this.questions.set(await this.lms.getAdminQuestions(ex.id));
  }

  async saveExercise(): Promise<void> {
    if (!this.exForm.title.trim() || !this.exForm.lesson_id) {
      this.toast.error('Title and lesson are required.');
      return;
    }

    this.savingEx.set(true);
    try {
      const current = this.editingExercise();
      const payload = {
        ...this.exForm,
        phase_id: this.exForm.phase_id || null,
      };
      if (current?.id) {
        const updated = await this.lms.updateExercise(current.id, payload);
        this.exercises.update((list) => list.map((e) => (e.id === updated.id ? updated : e)));
        await this.selectExercise(updated);
        this.toast.success('Activity updated!');
      } else {
        const created = await this.lms.createExercise(payload);
        this.exercises.update((list) => [created, ...list]);
        await this.selectExercise(created);
        this.toast.success('Activity created!');
      }
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to save activity');
    } finally {
      this.savingEx.set(false);
    }
  }

  async deleteExercise(id: string): Promise<void> {
    if (!confirm('Delete this activity and all its questions?')) return;
    try {
      await this.lms.deleteExercise(id);
      this.exercises.update((list) => list.filter((e) => e.id !== id));
      this.selectedExercise.set(null);
      this.editingExercise.set(null);
      this.toast.success('Activity deleted.');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to delete activity');
    }
  }

  async addQuestion(): Promise<void> {
    const ex = this.selectedExercise();
    if (!ex || !this.qForm.question_text.trim()) {
      this.toast.error('Question prompt is required.');
      return;
    }

    let options: unknown = [];
    let correct_answer: unknown = '';

    if (this.qForm.question_type === 'MULTIPLE_CHOICE') {
      const opts = this.qForm.optionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      if (opts.length < 2) {
        this.toast.error('Provide at least two options.');
        return;
      }
      options = opts;
      correct_answer = this.qForm.correctText.trim() || opts[0];
    } else if (this.qForm.question_type === 'TRUE_FALSE') {
      options = ['True', 'False'];
      correct_answer = this.qForm.correctTf;
    } else if (this.qForm.question_type === 'FILL_IN_BLANK') {
      options = [];
      correct_answer = this.qForm.correctText.trim();
    } else if (this.qForm.question_type === 'MATCHING') {
      const lines = this.qForm.matchingText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.includes('='));
      if (lines.length < 2) {
        this.toast.error('Provide at least two "Left = Right" pairs.');
        return;
      }
      const left: string[] = [];
      const right: string[] = [];
      const map: Record<string, string> = {};
      for (const line of lines) {
        const [l, r] = line.split('=').map((s) => s.trim());
        left.push(l);
        right.push(r);
        map[l] = r;
      }
      options = { left, right };
      correct_answer = map;
    }

    this.savingQ.set(true);
    try {
      const created = await this.lms.upsertQuestion({
        exercise_id: ex.id,
        question_text: this.qForm.question_text.trim(),
        question_type: this.qForm.question_type,
        options: options as ExerciseQuestion['options'],
        correct_answer,
        explanation: this.qForm.explanation.trim(),
        marks: this.qForm.marks || 1,
        display_order: this.questions().length + 1,
      });
      this.questions.update((list) => [...list, created]);
      this.qForm.question_text = '';
      this.qForm.optionsText = '';
      this.qForm.correctText = '';
      this.qForm.matchingText = '';
      this.qForm.explanation = '';
      this.toast.success('Question added!');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to add question');
    } finally {
      this.savingQ.set(false);
    }
  }

  async deleteQuestion(id: string): Promise<void> {
    try {
      await this.lms.deleteQuestion(id);
      this.questions.update((list) => list.filter((q) => q.id !== id));
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to delete question');
    }
  }
}
