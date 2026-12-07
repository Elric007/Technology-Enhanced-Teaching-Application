import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LmsService, PHASE_ORDER } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  Exercise,
  LearnerProgress,
  LearningObjective,
  LearningResource,
  Lesson,
  LessonPhase,
  PhaseType,
} from '../../../shared/interfaces/models';
import { ResourceViewerComponent } from '../../../shared/components/resource-viewer.component';
import { LucideArrowLeft, LucideTarget, LucideCircleCheck, LucideClipboardCheck, LucideMessageSquare, LucideChevronRight, LucideClock } from "@lucide/angular";

@Component({
  selector: 'app-lesson-detail',
  standalone: true,
  imports: [RouterLink, ResourceViewerComponent, LucideArrowLeft, LucideTarget, LucideCircleCheck, LucideClipboardCheck, LucideMessageSquare, LucideChevronRight, LucideClock],
  template: `
    <div class="lesson-detail">
      <a routerLink="/student/lessons" class="back-link">
        <svg lucideArrowLeft [size]="16" ></svg>
        Back to Lessons
      </a>

      @if (loading()) {
        <div class="skeleton" style="height: 160px;"></div>
        <div class="skeleton" style="height: 280px;"></div>
      } @else if (lesson()) {
        <!-- Lesson Header & Intro -->
        <header class="lesson-header">
          <div class="lesson-header__meta">
            <span class="badge badge--sage">5E Learning Module</span>
            <span class="lesson-duration">
              <svg lucideClock [size]="14" ></svg>
              {{ lesson()!.estimated_duration }}
            </span>
          </div>
          <h1 class="editorial-heading lesson-title">{{ lesson()!.title }}</h1>
          @if (lesson()!.introduction) {
            <p class="lesson-intro">{{ lesson()!.introduction }}</p>
          }

          <div class="lesson-progress-row">
            <div class="progress-track">
              <div class="progress-fill" [style.width.%]="progressPct()"></div>
            </div>
            <span class="progress-text">{{ progressPct() }}% completed</span>
          </div>
        </header>

        <!-- Learning Objectives -->
        @if (objectives().length > 0) {
          <section class="card card--cream objectives-card">
            <div class="objectives-card__head">
              <svg lucideTarget [size]="18" ></svg>
              <span>Learning objectives</span>
            </div>
            <ul class="objectives-list">
              @for (obj of objectives(); track obj.id) {
                <li>{{ obj.objective_text }}</li>
              }
            </ul>
          </section>
        }

        <!-- 5E Stepper -->
        <nav class="stepper" aria-label="5E Instructional Phases">
          @for (phaseType of phaseOrder; track phaseType; let i = $index) {
            <button
              type="button"
              class="stepper__step"
              [class.active]="activePhaseType() === phaseType"
              [class.completed]="isPhaseCompleted(phaseType)"
              (click)="selectPhase(phaseType)"
            >
              <span class="stepper__num">
                @if (isPhaseCompleted(phaseType)) {
                  <svg lucideCircleCheck [size]="15" ></svg>
                } @else {
                  {{ i + 1 }}
                }
              </span>
              <span class="stepper__label">{{ formatPhaseName(phaseType) }}</span>
            </button>
          }
        </nav>

        <!-- Active 5E Phase Content -->
        @if (activePhase()) {
          <section class="phase-panel card">
            <div class="phase-panel__head">
              <div>
                <span class="section-label">
                  Phase {{ activePhaseIndex() + 1 }} of 5 · {{ formatPhaseName(activePhase()!.phase_type) }}
                </span>
                <h2 class="editorial-heading phase-panel__title">{{ activePhase()!.title }}</h2>
              </div>

              <button
                type="button"
                class="btn btn--sm"
                [class]="isPhaseCompleted(activePhase()!.phase_type) ? 'btn--sage' : 'btn--secondary'"
                (click)="togglePhaseComplete(activePhase()!)"
              >
                <svg lucideCircleCheck [size]="16" ></svg>
                {{ isPhaseCompleted(activePhase()!.phase_type) ? 'Completed' : 'Mark Complete' }}
              </button>
            </div>

            @if (activePhase()!.introduction) {
              <p class="phase-intro">{{ activePhase()!.introduction }}</p>
            }

            @if (activePhase()!.instructions) {
              <div class="alert alert--info">
                <div>
                  <strong>Learner Instructions:</strong> {{ activePhase()!.instructions }}
                </div>
              </div>
            }

            @if (activePhase()!.content) {
              <div class="phase-content">{{ activePhase()!.content }}</div>
            }

            <!-- Associated Media & Written Resources -->
            @if (phaseResources().length > 0) {
              <div class="phase-subsection">
                <h3 class="editorial-heading subsection-title">Learning Materials</h3>
                <div class="resource-stack">
                  @for (res of phaseResources(); track res.id) {
                    <app-resource-viewer [resource]="res" />
                  }
                </div>
              </div>
            }

            <!-- Associated Interactive Exercises & Assessments -->
            @if (phaseExercises().length > 0) {
              <div class="phase-subsection">
                <h3 class="editorial-heading subsection-title">Activities &amp; Assessment</h3>
                <div class="exercise-stack">
                  @for (ex of phaseExercises(); track ex.id) {
                    <a
                      [routerLink]="['/student/exercises', ex.id]"
                      class="card card--cream card--interactive exercise-link"
                    >
                      <div class="exercise-link__icon">
                        <svg lucideClipboardCheck [size]="20" ></svg>
                      </div>
                      <div class="exercise-link__body">
                        <div class="exercise-link__top">
                          <span class="exercise-link__title">{{ ex.title }}</span>
                          <span
                            class="badge"
                            [class]="ex.exercise_kind === 'ASSESSMENT' ? 'badge--terracotta' : 'badge--sage'"
                          >
                            {{ ex.exercise_kind === 'ASSESSMENT' ? 'Assessment' : 'Practice' }}
                          </span>
                        </div>
                        <p class="exercise-link__desc">{{ ex.description }}</p>
                      </div>
                      <svg lucideChevronRight [size]="18" ></svg>
                    </a>
                  }
                </div>
              </div>
            }

            <!-- Phase Navigation Footer -->
            <footer class="phase-footer">
              <a routerLink="/student/discussions" class="btn btn--ghost btn--sm">
                <svg lucideMessageSquare [size]="16" ></svg>
                Lesson Discussion
              </a>

              @if (activePhaseIndex() < 4) {
                <button
                  type="button"
                  class="btn btn--primary btn--sm"
                  (click)="nextPhase()"
                >
                  Next: {{ formatPhaseName(phaseOrder[activePhaseIndex() + 1]) }}
                  <svg lucideChevronRight [size]="16" ></svg>
                </button>
              }
            </footer>
          </section>
        }
      }
    </div>
  `,
  styles: `
    .lesson-detail {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-muted);
      align-self: flex-start;

      &:hover {
        color: var(--color-forest);
      }
    }

    .lesson-header {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .lesson-header__meta {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .lesson-duration {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.82rem;
      color: var(--color-muted);
    }

    .lesson-title {
      font-size: clamp(1.5rem, 3vw, 2rem);
    }

    .lesson-intro {
      font-size: 0.95rem;
      color: var(--color-charcoal);
      line-height: 1.65;
    }

    .lesson-progress-row {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-top: var(--space-2);
    }

    .progress-text {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--color-forest);
      white-space: nowrap;
    }

    .objectives-card__head {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-weight: 600;
      color: var(--color-forest);
      margin-bottom: var(--space-2);
    }

    .objectives-list {
      margin: 0;
      padding-left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.9rem;
    }

    .stepper {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: var(--space-2);
    }

    .stepper__step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: var(--space-2) var(--space-1);
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      cursor: pointer;
      color: var(--color-muted);
      font-family: var(--font-sans);
      transition: background-color var(--transition-fast), border-color var(--transition-fast);

      &:hover {
        background: var(--color-cream);
      }

      &.active {
        background: var(--color-white);
        border-color: var(--color-sage);
        color: var(--color-forest);
        font-weight: 600;
      }
    }

    .stepper__num {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.82rem;
      font-weight: 600;
      background: var(--color-cream);
      border: 1px solid var(--color-beige);
      color: var(--color-charcoal);
    }

    .stepper__step.active .stepper__num {
      background: var(--color-forest);
      border-color: var(--color-forest);
      color: var(--color-white);
    }

    .stepper__step.completed .stepper__num {
      background: var(--color-sage);
      border-color: var(--color-sage);
      color: var(--color-white);
    }

    .stepper__label {
      font-size: 0.75rem;
      text-align: center;
    }

    .phase-panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .phase-panel__head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .phase-panel__title {
      font-size: 1.35rem;
      margin-top: 2px;
    }

    .phase-intro {
      font-size: 0.95rem;
      color: var(--color-muted);
    }

    .phase-content {
      white-space: pre-wrap;
      line-height: 1.7;
      font-size: 0.95rem;
    }

    .phase-subsection {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding-top: var(--space-3);
      border-top: 1px solid var(--color-beige-subtle);
    }

    .subsection-title {
      font-size: 1.1rem;
    }

    .resource-stack,
    .exercise-stack {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .exercise-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      text-decoration: none;
      color: inherit;
      padding: var(--space-4);
    }

    .exercise-link__icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--color-white);
      border: 1px solid var(--color-beige);
      color: var(--color-forest);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .exercise-link__body {
      flex: 1;
      min-width: 0;
    }

    .exercise-link__top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .exercise-link__title {
      font-weight: 600;
      font-size: 0.95rem;
    }

    .exercise-link__desc {
      font-size: 0.85rem;
      color: var(--color-muted);
      margin-top: 2px;
    }

    .phase-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding-top: var(--space-3);
      border-top: 1px solid var(--color-beige-subtle);
    }
  `,
})
export class LessonDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly phaseOrder = PHASE_ORDER;

  readonly loading = signal(true);
  readonly lesson = signal<Lesson | null>(null);
  readonly objectives = signal<LearningObjective[]>([]);
  readonly phases = signal<LessonPhase[]>([]);
  readonly resources = signal<LearningResource[]>([]);
  readonly exercises = signal<Exercise[]>([]);
  readonly progress = signal<LearnerProgress[]>([]);
  readonly activePhaseType = signal<PhaseType>('ENGAGE');

  readonly activePhase = computed(() =>
    this.phases().find((p) => p.phase_type === this.activePhaseType()) ?? this.phases()[0] ?? null
  );

  readonly activePhaseIndex = computed(() =>
    this.phaseOrder.indexOf(this.activePhaseType())
  );

  readonly phaseResources = computed(() => {
    const phase = this.activePhase();
    if (!phase) return [];
    return this.resources().filter((r) => r.phase_id === phase.id || !r.phase_id);
  });

  readonly phaseExercises = computed(() => {
    const phase = this.activePhase();
    if (!phase) return [];
    return this.exercises().filter((e) => e.phase_id === phase.id || !e.phase_id);
  });

  readonly progressPct = computed(() => {
    const completed = this.progress().filter((p) => p.completion_status === 'completed').length;
    return Math.min(100, Math.round((completed / 5) * 100));
  });

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    try {
      const [lesson, objectives, phases, resources, exercises, progress] = await Promise.all([
        this.lms.getLessonById(id),
        this.lms.getObjectives(id),
        this.lms.getPhases(id),
        this.lms.getResources({ lessonId: id, onlyPublished: true }),
        this.lms.getExercises({ lessonId: id, onlyPublished: true }),
        this.lms.getMyProgress(id),
      ]);

      this.lesson.set(lesson);
      this.objectives.set(objectives);
      this.phases.set(phases);
      this.resources.set(resources);
      this.exercises.set(exercises);
      this.progress.set(progress);
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to load lesson');
    } finally {
      this.loading.set(false);
    }
  }

  selectPhase(phaseType: PhaseType): void {
    this.activePhaseType.set(phaseType);
  }

  nextPhase(): void {
    const idx = this.activePhaseIndex();
    if (idx >= 0 && idx < this.phaseOrder.length - 1) {
      this.activePhaseType.set(this.phaseOrder[idx + 1]);
    }
  }

  formatPhaseName(phaseType: PhaseType): string {
    return phaseType.charAt(0) + phaseType.slice(1).toLowerCase();
  }

  isPhaseCompleted(phaseType: PhaseType): boolean {
    const phase = this.phases().find((p) => p.phase_type === phaseType);
    if (!phase) return false;
    return this.progress().some(
      (p) => p.phase_id === phase.id && p.completion_status === 'completed'
    );
  }

  async togglePhaseComplete(phase: LessonPhase): Promise<void> {
    const currentlyDone = this.isPhaseCompleted(phase.phase_type);
    const nextStatus = currentlyDone ? 'in_progress' : 'completed';

    try {
      const updated = await this.lms.setPhaseProgress(phase.lesson_id, phase.id, nextStatus);
      this.progress.update((list) => {
        const filtered = list.filter((p) => p.phase_id !== phase.id);
        return [...filtered, updated];
      });
      this.toast.success(
        nextStatus === 'completed'
          ? `${this.formatPhaseName(phase.phase_type)} phase marked as completed!`
          : 'Phase marked as in progress.'
      );
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Could not update progress');
    }
  }
}
