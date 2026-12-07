import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/auth/auth.service';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  AssessmentAttempt,
  AssessmentSubmissionResult,
  LearnerProgress,
  Lesson,
} from '../../../shared/interfaces/models';
import { LucideEye, LucideUser, LucideShieldCheck } from "@lucide/angular";

@Component({
  selector: 'app-student-progress',
  standalone: true,
  imports: [FormsModule, DatePipe, LucideEye, LucideUser, LucideShieldCheck],
  template: `
    <div class="progress-page">
      <header class="page-head">
        <h1 class="editorial-heading">Progress, Results &amp; Profile</h1>
        <p class="page-subtitle">
          Track your lesson completion, review assessment feedback, and manage your learner profile.
        </p>
      </header>

      <!-- Profile Card -->
      <section class="card profile-card">
        <div class="profile-card__head">
          <div class="profile-avatar">
            <svg lucideUser [size]="22" ></svg>
          </div>
          <div>
            <h2 class="editorial-heading" style="font-size: 1.15rem;">
              {{ auth.profile()?.full_name || 'Learner' }}
            </h2>
            <p style="font-size: 0.85rem; color: var(--color-muted);">
              {{ auth.profile()?.email || auth.user()?.email }} · Role: {{ auth.profile()?.role || 'unknown' }}
            </p>
            @if (auth.profileError()) {
              <p style="font-size: 0.8rem; color: var(--color-danger); margin-top: 4px;">
                Profile load issue: {{ auth.profileError() }}
              </p>
            }
          </div>
        </div>

        <form (ngSubmit)="saveName()" class="profile-form">
          <input
            type="text"
            class="form-control"
            [(ngModel)]="displayName"
            name="displayName"
            placeholder="Your display name"
          />
          <button type="submit" class="btn btn--secondary btn--sm" [disabled]="savingName()">
            {{ savingName() ? 'Saving...' : 'Update Name' }}
          </button>
        </form>
      </section>

      <!-- Lesson Progress -->
      <section class="card">
        <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-3);">
          Module Progress
        </h2>
        <div class="lesson-prog-list">
          @for (lesson of lessons(); track lesson.id) {
            <div class="lesson-prog-item">
              <div class="lesson-prog-item__top">
                <span class="lesson-prog-item__title">{{ lesson.title }}</span>
                <span class="badge badge--sage">{{ getLessonPct(lesson.id) }}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="getLessonPct(lesson.id)"></div>
              </div>
            </div>
          } @empty {
            <p style="color: var(--color-muted);">No published lessons yet.</p>
          }
        </div>
      </section>

      <!-- Assessment History -->
      <section class="card">
        <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-3);">
          Assessment History &amp; Feedback
        </h2>
        @if (attempts().length === 0) {
          <p style="color: var(--color-muted);">
            You have not submitted any exercises or assessments yet.
          </p>
        } @else {
          <div class="attempt-list">
            @for (attempt of attempts(); track attempt.id) {
              <div class="attempt-row">
                <div>
                  <div class="attempt-title">{{ attempt.exercises?.title || 'Assessment' }}</div>
                  <div class="attempt-meta">
                    {{ attempt.score }} / {{ attempt.total_marks }} ({{ attempt.percentage }}%) ·
                    {{ attempt.submitted_at | date: 'medium' }}
                  </div>
                </div>
                <div class="attempt-actions">
                  <span class="badge" [class]="attempt.passed ? 'badge--success' : 'badge--warning'">
                    {{ attempt.passed ? 'Passed' : 'Review' }}
                  </span>
                  <button
                    type="button"
                    class="btn btn--ghost btn--sm"
                    (click)="inspectAttempt(attempt.id)"
                  >
                    <svg lucideEye [size]="15" ></svg>
                    Feedback
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </section>

      <!-- Selected Attempt Detail Drawer/Card -->
      @if (inspectedAttempt()) {
        <section class="card card--cream">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-3);">
            <h3 class="editorial-heading" style="font-size: 1.15rem;">
              Detailed Feedback: {{ inspectedAttempt()!.exercise_title }}
            </h3>
            <button
              type="button"
              class="btn btn--secondary btn--sm"
              (click)="inspectedAttempt.set(null)"
            >
              Close
            </button>
          </div>

          <div class="detail-list">
            @for (r of inspectedAttempt()!.responses; track r.question_id; let idx = $index) {
              <div class="detail-item">
                <div style="display: flex; justify-content: space-between; gap: 0.5rem;">
                  <strong>Q{{ idx + 1 }}: {{ r.question_text }}</strong>
                  <span class="badge" [class]="r.is_correct ? 'badge--success' : 'badge--danger'">
                    {{ r.marks_awarded }}/{{ r.max_marks }}
                  </span>
                </div>
                @if (r.explanation) {
                  <p style="font-size: 0.85rem; color: var(--color-forest); margin-top: 4px;">
                    {{ r.explanation }}
                  </p>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- Academic Integrity, Privacy & Submission Guide -->
      <section class="card card--cream">
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
          <svg lucideShieldCheck [size]="18" ></svg>
          <h2 class="editorial-heading" style="font-size: 1.1rem;">
            Submission, Copyright &amp; Academic Integrity
          </h2>
        </div>
        <p style="font-size: 0.875rem; color: var(--color-muted); line-height: 1.6;">
          All interactive exercises and assessments are completed directly within this portal and
          graded automatically on the server. Please observe academic integrity by completing
          assessments independently, respecting copyright on downloaded materials, and following any
          classroom reflection tasks assigned by your instructor.
        </p>
      </section>
    </div>
  `,
  styles: `
    .progress-page {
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

    .profile-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .profile-card__head {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .profile-avatar {
      width: 46px;
      height: 46px;
      border-radius: 50%;
      background: var(--color-sage-tint);
      color: var(--color-forest);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .profile-form {
      display: flex;
      gap: var(--space-2);
      flex-wrap: wrap;

      .form-control {
        flex: 1;
        min-width: 200px;
      }
    }

    .lesson-prog-list,
    .attempt-list,
    .detail-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .lesson-prog-item__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .lesson-prog-item__title {
      font-weight: 500;
      font-size: 0.925rem;
    }

    .attempt-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--color-ivory);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
    }

    .attempt-title {
      font-weight: 600;
      font-size: 0.925rem;
    }

    .attempt-meta {
      font-size: 0.8rem;
      color: var(--color-muted);
    }

    .attempt-actions {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .detail-item {
      padding: var(--space-3);
      background: var(--color-white);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
      font-size: 0.9rem;
    }
  `,
})
export class StudentProgressComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly lessons = signal<Lesson[]>([]);
  readonly progress = signal<LearnerProgress[]>([]);
  readonly attempts = signal<AssessmentAttempt[]>([]);
  readonly inspectedAttempt = signal<AssessmentSubmissionResult | null>(null);
  readonly savingName = signal(false);

  displayName = '';

  async ngOnInit(): Promise<void> {
    this.displayName = this.auth.profile()?.full_name ?? '';
    const [lessons, progress, attempts] = await Promise.all([
      this.lms.getLessons(true),
      this.lms.getMyProgress(),
      this.lms.getMyAttempts(),
    ]);
    this.lessons.set(lessons);
    this.progress.set(progress);
    this.attempts.set(attempts);
  }

  getLessonPct(lessonId: string): number {
    const done = this.progress().filter(
      (p) => p.lesson_id === lessonId && p.completion_status === 'completed'
    ).length;
    return Math.min(100, Math.round((done / 5) * 100));
  }

  async saveName(): Promise<void> {
    if (!this.displayName.trim()) return;
    this.savingName.set(true);
    try {
      const res = await this.auth.updateProfileName(this.displayName);
      if (res.error) {
        this.toast.error(res.error);
      } else {
        this.toast.success('Profile updated!');
      }
    } finally {
      this.savingName.set(false);
    }
  }

  async inspectAttempt(attemptId: string): Promise<void> {
    try {
      const details = await this.lms.getAttemptDetails(attemptId);
      this.inspectedAttempt.set(details);
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to load attempt details');
    }
  }
}
