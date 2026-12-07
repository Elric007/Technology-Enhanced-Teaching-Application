import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import { AssessmentAttempt, AssessmentSubmissionResult } from '../../../shared/interfaces/models';
import { LucideEye } from "@lucide/angular";

@Component({
  selector: 'app-admin-results',
  standalone: true,
  imports: [DatePipe, LucideEye],
  template: `
    <div class="admin-results">
      <header class="page-head">
        <h1 class="editorial-heading">Student Assessment Results</h1>
        <p class="page-subtitle">
          Review learner scores, percentages, and question-by-question responses.
        </p>
      </header>

      @if (loading()) {
        <div class="skeleton" style="height: 200px;"></div>
      } @else if (attempts().length === 0) {
        <div class="card card--cream">
          <p style="color: var(--color-muted);">No student assessment submissions recorded yet.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Activity</th>
                <th>Score</th>
                <th>Status</th>
                <th>Submitted</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (a of attempts(); track a.id) {
                <tr>
                  <td>
                    <strong>{{ a.profiles?.full_name || 'Learner' }}</strong>
                    <div style="font-size: 0.78rem; color: var(--color-muted);">
                      {{ a.profiles?.email }}
                    </div>
                  </td>
                  <td>{{ a.exercises?.title || 'Assessment' }}</td>
                  <td>{{ a.score }} / {{ a.total_marks }} ({{ a.percentage }}%)</td>
                  <td>
                    <span class="badge" [class]="a.passed ? 'badge--success' : 'badge--warning'">
                      {{ a.passed ? 'Passed' : 'Needs Review' }}
                    </span>
                  </td>
                  <td>{{ a.submitted_at | date: 'short' }}</td>
                  <td>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      (click)="inspect(a.id)"
                    >
                      <svg lucideEye [size]="15" ></svg>
                      Inspect
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (inspected()) {
        <section class="card card--cream">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-3);">
            <h2 class="editorial-heading" style="font-size: 1.15rem;">
              Submission Breakdown: {{ inspected()!.exercise_title }}
            </h2>
            <button type="button" class="btn btn--secondary btn--sm" (click)="inspected.set(null)">
              Close
            </button>
          </div>
          <div style="display: flex; flex-direction: column; gap: var(--space-2);">
            @for (r of inspected()!.responses; track r.question_id; let idx = $index) {
              <div class="card" style="padding: var(--space-3);">
                <div style="display: flex; justify-content: space-between; gap: 0.5rem;">
                  <strong>Q{{ idx + 1 }}: {{ r.question_text }}</strong>
                  <span class="badge" [class]="r.is_correct ? 'badge--success' : 'badge--danger'">
                    {{ r.marks_awarded }}/{{ r.max_marks }}
                  </span>
                </div>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: `
    .admin-results {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .page-head h1 {
      font-size: 1.65rem;
    }

    .page-subtitle {
      color: var(--color-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }
  `,
})
export class AdminResultsComponent implements OnInit {
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly attempts = signal<AssessmentAttempt[]>([]);
  readonly inspected = signal<AssessmentSubmissionResult | null>(null);

  async ngOnInit(): Promise<void> {
    try {
      this.attempts.set(await this.lms.getAllAttemptsAdmin());
    } finally {
      this.loading.set(false);
    }
  }

  async inspect(attemptId: string): Promise<void> {
    try {
      this.inspected.set(await this.lms.getAttemptDetails(attemptId));
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to load details');
    }
  }
}
