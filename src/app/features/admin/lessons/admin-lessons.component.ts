import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LmsService, PHASE_ORDER } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  LearningObjective,
  Lesson,
  LessonPhase,
  PhaseType,
  PublishStatus,
} from '../../../shared/interfaces/models';
import { LucidePlus, LucideTrash2, LucideSave, LucideCircleCheck, LucideLayers } from "@lucide/angular";

@Component({
  selector: 'app-admin-lessons',
  standalone: true,
  imports: [FormsModule, LucidePlus, LucideTrash2, LucideSave, LucideCircleCheck, LucideLayers],
  template: `
    <div class="admin-lessons">
      <header class="page-head-row">
        <div>
          <h1 class="editorial-heading">Lessons &amp; 5E Phases</h1>
          <p class="page-subtitle">
            Create lessons, define learning objectives, and configure all five 5E instructional phases.
          </p>
        </div>
        <button type="button" class="btn btn--primary btn--sm" (click)="startNewLesson()">
          <svg lucidePlus [size]="16" ></svg>
          New Lesson
        </button>
      </header>

      <div class="lessons-workspace">
        <!-- Lesson List -->
        <aside class="lesson-list">
          @for (item of lessons(); track item.id) {
            <button
              type="button"
              class="card lesson-nav-item"
              [class.active]="selectedLesson()?.id === item.id"
              (click)="selectLesson(item)"
            >
              <div class="lesson-nav-item__top">
                <span
                  class="badge"
                  [class]="
                    item.status === 'published'
                      ? 'badge--success'
                      : item.status === 'draft'
                        ? 'badge--warning'
                        : 'badge--cream'
                  "
                >
                  {{ item.status }}
                </span>
                @if (item.is_featured) {
                  <span class="badge badge--sage">Featured</span>
                }
              </div>
              <div class="lesson-nav-item__title">{{ item.title }}</div>
              <div class="lesson-nav-item__dur">{{ item.estimated_duration }}</div>
            </button>
          } @empty {
            <div class="card card--cream">
              <p style="font-size: 0.9rem; color: var(--color-muted);">
                No lessons yet. Click "New Lesson" to create one.
              </p>
            </div>
          }
        </aside>

        <!-- Lesson & 5E Editor -->
        <section class="editor-area">
          @if (editingLesson()) {
            <div class="card editor-card">
              <div class="editor-card__head">
                <h2 class="editorial-heading" style="font-size: 1.25rem;">
                  {{ editingLesson()!.id ? 'Edit Lesson Details' : 'Create New Lesson' }}
                </h2>
                @if (editingLesson()!.id) {
                  <button
                    type="button"
                    class="btn btn--danger btn--sm"
                    (click)="deleteLesson(editingLesson()!.id!)"
                  >
                    <svg lucideTrash2 [size]="15" ></svg>
                    Delete
                  </button>
                }
              </div>

              <form (ngSubmit)="saveLesson()">
                <div class="form-group">
                  <label class="form-label" for="lTitle">Lesson Title <span class="required">*</span></label>
                  <input
                    id="lTitle"
                    name="lTitle"
                    type="text"
                    class="form-control"
                    [(ngModel)]="lessonForm.title"
                    required
                  />
                </div>

                <div class="form-row-2">
                  <div class="form-group">
                    <label class="form-label" for="lDur">Estimated Duration</label>
                    <input
                      id="lDur"
                      name="lDur"
                      type="text"
                      class="form-control"
                      [(ngModel)]="lessonForm.estimated_duration"
                      placeholder="e.g., 45 mins"
                    />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="lStatus">Publication Status</label>
                    <select
                      id="lStatus"
                      name="lStatus"
                      class="form-control"
                      [(ngModel)]="lessonForm.status"
                    >
                      <option value="draft">Draft (Hidden from learners)</option>
                      <option value="published">Published (Visible to learners)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="lDesc">Short Description</label>
                  <textarea
                    id="lDesc"
                    name="lDesc"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="lessonForm.description"
                  ></textarea>
                </div>

                <div class="form-group">
                  <label class="form-label" for="lIntro">Lesson Introduction</label>
                  <textarea
                    id="lIntro"
                    name="lIntro"
                    class="form-control"
                    rows="3"
                    [(ngModel)]="lessonForm.introduction"
                  ></textarea>
                </div>

                <label class="checkbox-row">
                  <input
                    type="checkbox"
                    name="lFeat"
                    [(ngModel)]="lessonForm.is_featured"
                  />
                  <span>Feature this lesson on the Student Dashboard</span>
                </label>

                <div style="display: flex; justify-content: flex-end; margin-top: var(--space-3);">
                  <button type="submit" class="btn btn--primary btn--sm" [disabled]="saving()">
                    <svg lucideSave [size]="16" ></svg>
                    {{ saving() ? 'Saving...' : 'Save Lesson' }}
                  </button>
                </div>
              </form>
            </div>
          }

          @if (selectedLesson()) {
            <!-- Learning Objectives -->
            <div class="card editor-card">
              <h3 class="editorial-heading" style="font-size: 1.15rem;">Learning Objectives</h3>
              <p class="form-hint" style="margin-bottom: var(--space-3);">
                Align these objectives with your Part 1 lesson plan.
              </p>

              <div class="obj-list">
                @for (obj of objectives(); track obj.id; let idx = $index) {
                  <div class="obj-item">
                    <span>{{ idx + 1 }}. {{ obj.objective_text }}</span>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      (click)="removeObjective(obj.id)"
                      aria-label="Remove objective"
                    >
                      <svg lucideTrash2 [size]="15" ></svg>
                    </button>
                  </div>
                }
              </div>

              <div class="obj-add-row">
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="newObjectiveText"
                  placeholder="Add a learning objective..."
                />
                <button
                  type="button"
                  class="btn btn--secondary btn--sm"
                  [disabled]="!newObjectiveText.trim()"
                  (click)="addObjective()"
                >
                  <svg lucidePlus [size]="15" ></svg>
                  Add
                </button>
              </div>
            </div>

            <!-- 5E Phases Editor -->
            <div class="card editor-card">
              <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: var(--space-3);">
                <svg lucideLayers [size]="18" ></svg>
                <h3 class="editorial-heading" style="font-size: 1.15rem;">5E Instructional Phases</h3>
              </div>

              <div class="phase-tabs">
                @for (pt of phaseOrder; track pt) {
                  <button
                    type="button"
                    class="phase-tab"
                    [class.active]="activePhaseType() === pt"
                    (click)="selectPhase(pt)"
                  >
                    {{ pt }}
                  </button>
                }
              </div>

              <form (ngSubmit)="savePhase()" class="phase-form">
                <div class="form-group">
                  <label class="form-label" for="pTitle">Phase Title</label>
                  <input
                    id="pTitle"
                    name="pTitle"
                    type="text"
                    class="form-control"
                    [(ngModel)]="phaseForm.title"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label" for="pIntro">Phase Introduction</label>
                  <textarea
                    id="pIntro"
                    name="pIntro"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="phaseForm.introduction"
                  ></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label" for="pInstr">Learner Instructions</label>
                  <textarea
                    id="pInstr"
                    name="pInstr"
                    class="form-control"
                    rows="2"
                    [(ngModel)]="phaseForm.instructions"
                  ></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label" for="pContent">Phase Content &amp; Notes</label>
                  <textarea
                    id="pContent"
                    name="pContent"
                    class="form-control"
                    rows="4"
                    [(ngModel)]="phaseForm.content"
                  ></textarea>
                </div>
                <div style="display: flex; justify-content: flex-end;">
                  <button type="submit" class="btn btn--primary btn--sm" [disabled]="savingPhase()">
                    <svg lucideCircleCheck [size]="16" ></svg>
                    {{ savingPhase() ? 'Saving Phase...' : 'Save ' + activePhaseType() + ' Phase' }}
                  </button>
                </div>
              </form>
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .admin-lessons {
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

    .lessons-workspace {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-5);

      @media (min-width: 900px) {
        grid-template-columns: 280px 1fr;
        align-items: start;
      }
    }

    .lesson-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .lesson-nav-item {
      text-align: left;
      cursor: pointer;
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-family: var(--font-sans);

      &.active {
        border-color: var(--color-forest);
        background: var(--color-cream);
      }
    }

    .lesson-nav-item__top {
      display: flex;
      gap: 4px;
    }

    .lesson-nav-item__title {
      font-weight: 600;
      font-size: 0.925rem;
    }

    .lesson-nav-item__dur {
      font-size: 0.78rem;
      color: var(--color-muted);
    }

    .editor-area {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .editor-card__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-4);
    }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-3);

      @media (min-width: 600px) {
        grid-template-columns: 1fr 1fr;
      }
    }

    .checkbox-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      cursor: pointer;
    }

    .obj-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin-bottom: var(--space-3);
    }

    .obj-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      background: var(--color-ivory);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
    }

    .obj-add-row {
      display: flex;
      gap: var(--space-2);
    }

    .phase-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: var(--space-4);
    }

    .phase-tab {
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-pill);
      border: 1px solid var(--color-beige);
      background: var(--color-ivory);
      font-family: var(--font-sans);
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-muted);
      cursor: pointer;

      &.active {
        background: var(--color-forest);
        border-color: var(--color-forest);
        color: var(--color-white);
      }
    }
  `,
})
export class AdminLessonsComponent implements OnInit {
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly phaseOrder = PHASE_ORDER;

  readonly lessons = signal<Lesson[]>([]);
  readonly selectedLesson = signal<Lesson | null>(null);
  readonly editingLesson = signal<Partial<Lesson> | null>(null);
  readonly objectives = signal<LearningObjective[]>([]);
  readonly phases = signal<LessonPhase[]>([]);
  readonly activePhaseType = signal<PhaseType>('ENGAGE');

  readonly saving = signal(false);
  readonly savingPhase = signal(false);

  newObjectiveText = '';

  lessonForm: {
    title: string;
    description: string;
    introduction: string;
    estimated_duration: string;
    status: PublishStatus;
    is_featured: boolean;
  } = {
    title: '',
    description: '',
    introduction: '',
    estimated_duration: '45 mins',
    status: 'draft',
    is_featured: false,
  };

  phaseForm: {
    id?: string;
    title: string;
    introduction: string;
    instructions: string;
    content: string;
  } = {
    title: '',
    introduction: '',
    instructions: '',
    content: '',
  };

  async ngOnInit(): Promise<void> {
    await this.loadLessons();
  }

  async loadLessons(): Promise<void> {
    const list = await this.lms.getLessons(false);
    this.lessons.set(list);
    if (list.length > 0 && !this.selectedLesson()) {
      await this.selectLesson(list[0]);
    }
  }

  startNewLesson(): void {
    this.selectedLesson.set(null);
    this.editingLesson.set({});
    this.lessonForm = {
      title: '',
      description: '',
      introduction: '',
      estimated_duration: '45 mins',
      status: 'draft',
      is_featured: false,
    };
  }

  async selectLesson(lesson: Lesson): Promise<void> {
    this.selectedLesson.set(lesson);
    this.editingLesson.set(lesson);
    this.lessonForm = {
      title: lesson.title,
      description: lesson.description,
      introduction: lesson.introduction,
      estimated_duration: lesson.estimated_duration,
      status: lesson.status,
      is_featured: lesson.is_featured,
    };

    const [objs, phases] = await Promise.all([
      this.lms.getObjectives(lesson.id),
      this.lms.getPhases(lesson.id),
    ]);
    this.objectives.set(objs);
    this.phases.set(phases);
    this.selectPhase('ENGAGE');
  }

  async saveLesson(): Promise<void> {
    if (!this.lessonForm.title.trim()) {
      this.toast.error('Lesson title is required.');
      return;
    }

    this.saving.set(true);
    try {
      const current = this.editingLesson();
      if (current?.id) {
        const updated = await this.lms.updateLesson(current.id, this.lessonForm);
        this.lessons.update((list) => list.map((l) => (l.id === updated.id ? updated : l)));
        await this.selectLesson(updated);
        this.toast.success('Lesson updated!');
      } else {
        const created = await this.lms.createLesson(this.lessonForm);
        this.lessons.update((list) => [...list, created]);
        await this.selectLesson(created);
        this.toast.success('Lesson created with all 5E phases!');
      }
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to save lesson');
    } finally {
      this.saving.set(false);
    }
  }

  async deleteLesson(id: string): Promise<void> {
    if (!confirm('Delete this lesson and all its phases, media associations, and exercises?')) {
      return;
    }
    try {
      await this.lms.deleteLesson(id);
      this.lessons.update((list) => list.filter((l) => l.id !== id));
      this.selectedLesson.set(null);
      this.editingLesson.set(null);
      this.toast.success('Lesson deleted.');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to delete lesson');
    }
  }

  async addObjective(): Promise<void> {
    const lesson = this.selectedLesson();
    if (!lesson || !this.newObjectiveText.trim()) return;
    try {
      const created = await this.lms.createObjective(
        lesson.id,
        this.newObjectiveText.trim(),
        this.objectives().length + 1
      );
      this.objectives.update((list) => [...list, created]);
      this.newObjectiveText = '';
      this.toast.success('Objective added.');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to add objective');
    }
  }

  async removeObjective(id: string): Promise<void> {
    try {
      await this.lms.deleteObjective(id);
      this.objectives.update((list) => list.filter((o) => o.id !== id));
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to remove objective');
    }
  }

  selectPhase(pt: PhaseType): void {
    this.activePhaseType.set(pt);
    const found = this.phases().find((p) => p.phase_type === pt);
    this.phaseForm = {
      id: found?.id,
      title: found?.title ?? `${pt.charAt(0) + pt.slice(1).toLowerCase()} Phase`,
      introduction: found?.introduction ?? '',
      instructions: found?.instructions ?? '',
      content: found?.content ?? '',
    };
  }

  async savePhase(): Promise<void> {
    const lesson = this.selectedLesson();
    if (!lesson) return;

    this.savingPhase.set(true);
    try {
      const saved = await this.lms.upsertPhase({
        id: this.phaseForm.id,
        lesson_id: lesson.id,
        phase_type: this.activePhaseType(),
        title: this.phaseForm.title,
        introduction: this.phaseForm.introduction,
        instructions: this.phaseForm.instructions,
        content: this.phaseForm.content,
      });
      this.phases.update((list) => {
        const filtered = list.filter((p) => p.phase_type !== saved.phase_type);
        return [...filtered, saved];
      });
      this.phaseForm.id = saved.id;
      this.toast.success(`${this.activePhaseType()} phase saved!`);
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to save phase');
    } finally {
      this.savingPhase.set(false);
    }
  }
}
