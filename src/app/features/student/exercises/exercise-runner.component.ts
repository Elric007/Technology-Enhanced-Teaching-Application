import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  AssessmentAttempt,
  AssessmentSubmissionResult,
  Exercise,
  MatchingOptions,
  StudentExerciseQuestion,
} from '../../../shared/interfaces/models';
import { LucideArrowLeft, LucideCircleCheck, LucideCircleX, LucideRotateCcw, LucideSend, LucideAward } from "@lucide/angular";

@Component({
  selector: 'app-exercise-runner',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideArrowLeft, LucideCircleCheck, LucideCircleX, LucideRotateCcw, LucideSend, LucideAward],
  template: `
    <div class="runner-page">
      <a
        [routerLink]="exercise() ? ['/student/lessons', exercise()!.lesson_id] : ['/student/lessons']"
        class="back-link"
      >
        <svg lucideArrowLeft [size]="16" ></svg>
        Back to Lesson
      </a>

      @if (loading()) {
        <div class="skeleton" style="height: 140px;"></div>
        <div class="skeleton" style="height: 240px;"></div>
      } @else if (exercise()) {
        <header class="card card--cream runner-header">
          <div class="runner-header__badges">
            <span
              class="badge"
              [class]="exercise()!.exercise_kind === 'ASSESSMENT' ? 'badge--terracotta' : 'badge--sage'"
            >
              {{ exercise()!.exercise_kind === 'ASSESSMENT' ? 'Formative Assessment' : 'Interactive Exercise' }}
            </span>
            <span class="badge badge--cream">Passing score: {{ exercise()!.passing_score }}%</span>
          </div>
          <h1 class="editorial-heading runner-title">{{ exercise()!.title }}</h1>
          @if (exercise()!.description) {
            <p class="runner-desc">{{ exercise()!.description }}</p>
          }
          @if (exercise()!.instructions) {
            <div class="alert alert--info">
              <div><strong>Instructions:</strong> {{ exercise()!.instructions }}</div>
            </div>
          }
        </header>

        @if (result()) {
          <!-- Graded Result Summary -->
          <section class="card result-summary">
            <div class="result-summary__top">
              <div class="result-score-circle" [class.passed]="result()!.passed">
                <svg lucideAward [size]="24" ></svg>
                <span>{{ result()!.percentage }}%</span>
              </div>
              <div>
                <span class="badge" [class]="result()!.passed ? 'badge--success' : 'badge--warning'">
                  {{ result()!.passed ? 'Passed' : 'Needs Review' }}
                </span>
                <h2 class="editorial-heading" style="font-size: 1.35rem; margin-top: 4px;">
                  You scored {{ result()!.score }} out of {{ result()!.total_marks }} marks
                </h2>
                <p style="color: var(--color-muted); font-size: 0.9rem;">
                  Review your question-by-question feedback below.
                </p>
              </div>
            </div>

            @if (exercise()!.allow_retry) {
              <button type="button" class="btn btn--secondary btn--sm" (click)="resetForRetry()">
                <svg lucideRotateCcw [size]="16" ></svg>
                Try Again
              </button>
            }
          </section>

          <!-- Question-by-Question Feedback -->
          <section class="feedback-list">
            @for (item of result()!.responses; track item.question_id; let idx = $index) {
              <article class="card feedback-card" [class.is-correct]="item.is_correct">
                <div class="feedback-card__head">
                  <span class="feedback-num">Question {{ idx + 1 }}</span>
                  <span class="badge" [class]="item.is_correct ? 'badge--success' : 'badge--danger'">
                    @if (item.is_correct) {
                      <svg lucideCircleCheck [size]="14" ></svg>
                    } @else {
                      <svg lucideCircleX [size]="14" ></svg>
                    }
                    {{ item.marks_awarded }} / {{ item.max_marks }} marks
                  </span>
                </div>

                <p class="feedback-q">{{ item.question_text }}</p>

                <div class="feedback-answers">
                  <div>
                    <span class="ans-label">Your answer:</span>
                    <span class="ans-val">{{ formatAnswer(item.student_answer) }}</span>
                  </div>
                  @if (!item.is_correct) {
                    <div>
                      <span class="ans-label">Correct answer:</span>
                      <span class="ans-val ans-val--correct">
                        {{ formatAnswer(item.correct_answer) }}
                      </span>
                    </div>
                  }
                </div>

                @if (item.explanation) {
                  <div class="feedback-explanation">
                    <strong>Feedback:</strong> {{ item.explanation }}
                  </div>
                }
              </article>
            }
          </section>
        } @else {
          @if (!exercise()!.allow_retry && previousAttempts().length > 0) {
            <div class="alert alert--warning">
              You have already submitted this assessment. Retries are disabled by your instructor.
            </div>
          } @else {
            <!-- Question Form -->
            <form (ngSubmit)="submit()" class="questions-form">
              @for (q of questions(); track q.id; let idx = $index) {
                <article class="card question-card">
                  <div class="question-card__head">
                    <span class="section-label">Question {{ idx + 1 }} of {{ questions().length }}</span>
                    <span class="badge badge--cream">{{ q.marks }} {{ q.marks === 1 ? 'mark' : 'marks' }}</span>
                  </div>

                  <p class="question-text">{{ q.question_text }}</p>

                  @switch (q.question_type) {
                    @case ('MULTIPLE_CHOICE') {
                      <div class="option-list">
                        @for (opt of asStringArray(q.options); track opt) {
                          <label class="option-item" [class.selected]="answers[q.id] === opt">
                            <input
                              type="radio"
                              [name]="'q_' + q.id"
                              [value]="opt"
                              [(ngModel)]="answers[q.id]"
                            />
                            <span>{{ opt }}</span>
                          </label>
                        }
                      </div>
                    }
                    @case ('TRUE_FALSE') {
                      <div class="option-list option-list--inline">
                        @for (opt of ['True', 'False']; track opt) {
                          <label class="option-item" [class.selected]="answers[q.id] === opt">
                            <input
                              type="radio"
                              [name]="'q_' + q.id"
                              [value]="opt"
                              [(ngModel)]="answers[q.id]"
                            />
                            <span>{{ opt }}</span>
                          </label>
                        }
                      </div>
                    }
                    @case ('FILL_IN_BLANK') {
                      <div class="form-group" style="margin-bottom: 0;">
                        <input
                          type="text"
                          class="form-control"
                          [name]="'q_' + q.id"
                          [(ngModel)]="answers[q.id]"
                          placeholder="Type your answer here..."
                        />
                      </div>
                    }
                    @case ('MATCHING') {
                      <div class="matching-list">
                        @for (leftItem of asMatching(q.options).left; track leftItem) {
                          <div class="matching-row">
                            <span class="matching-left">{{ leftItem }}</span>
                            <select
                              class="form-control"
                              [name]="'match_' + q.id + '_' + leftItem"
                              [ngModel]="getMatchingValue(q.id, leftItem)"
                              (ngModelChange)="setMatchingValue(q.id, leftItem, $event)"
                            >
                              <option value="">Select match...</option>
                              @for (rightItem of asMatching(q.options).right; track rightItem) {
                                <option [value]="rightItem">{{ rightItem }}</option>
                              }
                            </select>
                          </div>
                        }
                      </div>
                    }
                  }
                </article>
              }

              <div class="submit-bar">
                <button
                  type="submit"
                  class="btn btn--primary btn--full"
                  [disabled]="submitting() || questions().length === 0"
                >
                  <svg lucideSend [size]="18" ></svg>
                  {{ submitting() ? 'Grading answers...' : 'Submit Answers' }}
                </button>
              </div>
            </form>
          }
        }
      }
    </div>
  `,
  styles: `
    .runner-page {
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

    .runner-header {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .runner-header__badges {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .runner-title {
      font-size: 1.5rem;
    }

    .runner-desc {
      font-size: 0.925rem;
      color: var(--color-muted);
    }

    .questions-form,
    .feedback-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .question-card,
    .feedback-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .question-card__head,
    .feedback-card__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .question-text,
    .feedback-q {
      font-size: 1rem;
      font-weight: 500;
      color: var(--color-charcoal);
    }

    .option-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);

      &--inline {
        display: grid;
        grid-template-columns: 1fr 1fr;
      }
    }

    .option-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-height: 44px;
      padding: 0.625rem 0.875rem;
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
      background: var(--color-ivory);
      cursor: pointer;
      font-size: 0.925rem;
      transition: border-color var(--transition-fast), background-color var(--transition-fast);

      &:hover {
        border-color: var(--color-sage);
      }

      &.selected {
        background: var(--color-sage-tint);
        border-color: var(--color-forest);
        font-weight: 500;
      }

      input[type='radio'] {
        accent-color: var(--color-forest);
      }
    }

    .matching-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .matching-row {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-2);
      align-items: center;

      @media (min-width: 640px) {
        grid-template-columns: 1fr 1.2fr;
      }
    }

    .matching-left {
      font-weight: 500;
      padding: 0.5rem 0.75rem;
      background: var(--color-cream);
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-beige);
    }

    .result-summary {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .result-summary__top {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .result-score-circle {
      width: 76px;
      height: 76px;
      border-radius: 50%;
      background: var(--color-warning-bg);
      color: var(--color-warning);
      border: 2px solid rgba(158, 106, 50, 0.3);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1rem;
      flex-shrink: 0;

      &.passed {
        background: var(--color-success-bg);
        color: var(--color-success);
        border-color: rgba(70, 107, 76, 0.35);
      }
    }

    .feedback-num {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--color-muted);
      text-transform: uppercase;
    }

    .feedback-answers {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0.9rem;
      padding: var(--space-3);
      background: var(--color-ivory);
      border-radius: var(--radius-sm);
    }

    .ans-label {
      color: var(--color-muted);
      margin-right: 6px;
    }

    .ans-val {
      font-weight: 500;

      &--correct {
        color: var(--color-success);
      }
    }

    .feedback-explanation {
      font-size: 0.875rem;
      color: var(--color-forest);
      background: var(--color-sage-tint);
      padding: var(--space-3);
      border-radius: var(--radius-sm);
    }
  `,
})
export class ExerciseRunnerComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly exercise = signal<Exercise | null>(null);
  readonly questions = signal<StudentExerciseQuestion[]>([]);
  readonly previousAttempts = signal<AssessmentAttempt[]>([]);
  readonly result = signal<AssessmentSubmissionResult | null>(null);

  answers: Record<string, unknown> = {};

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    try {
      const [ex, qs, attempts] = await Promise.all([
        this.lms.getExerciseById(id),
        this.lms.getStudentQuestions(id),
        this.lms.getMyAttempts(id),
      ]);
      this.exercise.set(ex);
      this.questions.set(qs);
      this.previousAttempts.set(attempts);
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to load activity');
    } finally {
      this.loading.set(false);
    }
  }

  asStringArray(opts: unknown): string[] {
    return Array.isArray(opts) ? (opts as string[]) : [];
  }

  asMatching(opts: unknown): MatchingOptions {
    const obj = opts as MatchingOptions;
    return {
      left: Array.isArray(obj?.left) ? obj.left : [],
      right: Array.isArray(obj?.right) ? obj.right : [],
    };
  }

  getMatchingValue(qId: string, leftKey: string): string {
    const map = (this.answers[qId] as Record<string, string>) || {};
    return map[leftKey] ?? '';
  }

  setMatchingValue(qId: string, leftKey: string, val: string): void {
    const current = (this.answers[qId] as Record<string, string>) || {};
    this.answers[qId] = { ...current, [leftKey]: val };
  }

  formatAnswer(ans: unknown): string {
    if (ans === null || ans === undefined || ans === '') return 'No answer';
    if (typeof ans === 'object') {
      return Object.entries(ans as Record<string, string>)
        .map(([k, v]) => `${k} → ${v}`)
        .join('; ');
    }
    return String(ans);
  }

  async submit(): Promise<void> {
    const ex = this.exercise();
    if (!ex) return;

    this.submitting.set(true);
    try {
      const graded = await this.lms.submitAssessment(ex.id, this.answers);
      this.result.set(graded);
      this.toast.success(`Submitted! Score: ${graded.score}/${graded.total_marks} (${graded.percentage}%)`);
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      this.submitting.set(false);
    }
  }

  resetForRetry(): void {
    this.answers = {};
    this.result.set(null);
  }
}
