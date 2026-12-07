import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LmsService } from '../../../core/services/lms.service';
import {
  AssessmentAttempt,
  Exercise,
  LearnerProgress,
  Lesson,
} from '../../../shared/interfaces/models';
import { LucideArrowRight, LucideCircleCheck, LucideClipboardList, LucideBookOpen, LucideClock, LucideCircleHelp } from "@lucide/angular";

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [RouterLink, LucideArrowRight, LucideCircleCheck, LucideClipboardList, LucideBookOpen, LucideClock, LucideCircleHelp],
  template: `
    <div class="dashboard">
      <section class="welcome-header">
        <p class="welcome-greeting">{{ greeting() }}, {{ firstName() }}</p>
        <h1 class="editorial-heading welcome-title">Your learning space</h1>
        <p class="welcome-subtitle">
          Continue your English learning journey at your own pace.
        </p>
      </section>

      @if (loading()) {
        <div class="skeleton" style="height: 190px; width: 100%;"></div>
        <div class="stats-grid">
          <div class="skeleton" style="height: 86px;"></div>
          <div class="skeleton" style="height: 86px;"></div>
        </div>
      } @else {
        @if (featuredLesson()) {
          <section class="card featured-card">
            <div class="featured-card__meta">
              <span class="badge badge--sage">Featured Lesson</span>
              <span class="featured-card__duration">
                <svg lucideClock [size]="14" ></svg>
                {{ featuredLesson()!.estimated_duration }}
              </span>
            </div>

            <h2 class="editorial-heading featured-card__title">
              {{ featuredLesson()!.title }}
            </h2>
            <p class="featured-card__desc">{{ featuredLesson()!.description }}</p>

            <div class="featured-card__progress">
              <div class="progress-track">
                <div class="progress-fill" [style.width.%]="featuredProgressPct()"></div>
              </div>
              <span class="progress-label">{{ featuredProgressPct() }}% complete</span>
            </div>

            <a
              [routerLink]="['/student/lessons', featuredLesson()!.id]"
              class="btn btn--primary"
            >
              Continue lesson
              <svg lucideArrowRight [size]="18" ></svg>
            </a>
          </section>
        } @else {
          <section class="card card--cream">
            <h2 class="editorial-heading" style="font-size: 1.2rem;">No published lessons yet</h2>
            <p style="color: var(--color-muted); margin-top: 0.35rem;">
              Your instructor has not published any lessons yet. Check back soon!
            </p>
          </section>
        }

        <section class="stats-grid" aria-label="Learning summary">
          <div class="card stat-card">
            <div class="stat-card__icon stat-card__icon--sage">
              <svg lucideCircleCheck [size]="20" ></svg>
            </div>
            <div>
              <div class="stat-card__value">{{ completedPhasesCount() }}</div>
              <div class="stat-card__label">Phases completed</div>
            </div>
          </div>

          <div class="card stat-card">
            <div class="stat-card__icon stat-card__icon--terracotta">
              <svg lucideClipboardList [size]="20" ></svg>
            </div>
            <div>
              <div class="stat-card__value">{{ pendingExercises().length }}</div>
              <div class="stat-card__label">Pending activities</div>
            </div>
          </div>
        </section>

        <section class="section-block">
          <div class="section-header">
            <h3 class="editorial-heading section-title">Your learning modules</h3>
            <a routerLink="/student/lessons" class="section-link">View all</a>
          </div>

          <div class="module-list">
            @for (lesson of lessons(); track lesson.id) {
              <a [routerLink]="['/student/lessons', lesson.id]" class="card card--interactive module-item">
                <div class="module-item__icon">
                  <svg lucideBookOpen [size]="18" ></svg>
                </div>
                <div class="module-item__body">
                  <div class="module-item__title">{{ lesson.title }}</div>
                  <div class="module-item__meta">{{ lesson.estimated_duration }} · 5E Module</div>
                </div>
                <svg lucideArrowRight [size]="18" class="module-item__arrow" ></svg>
              </a>
            }
          </div>
        </section>

        @if (recentAttempts().length > 0) {
          <section class="section-block">
            <div class="section-header">
              <h3 class="editorial-heading section-title">Recent assessment results</h3>
              <a routerLink="/student/progress" class="section-link">Full history</a>
            </div>
            <div class="results-list">
              @for (attempt of recentAttempts().slice(0, 3); track attempt.id) {
                <div class="card result-row">
                  <div>
                    <div class="result-row__title">
                      {{ attempt.exercises?.title || 'Assessment' }}
                    </div>
                    <div class="result-row__date">
                      Score: {{ attempt.score }} / {{ attempt.total_marks }} ({{ attempt.percentage }}%)
                    </div>
                  </div>
                  <span class="badge" [class]="attempt.passed ? 'badge--success' : 'badge--warning'">
                    {{ attempt.passed ? 'Passed' : 'Review' }}
                  </span>
                </div>
              }
            </div>
          </section>
        }

        <section class="card card--cream guide-card">
          <div class="guide-card__head">
            <svg lucideCircleHelp [size]="20" ></svg>
            <h3 class="editorial-heading" style="font-size: 1.1rem;">
              How to Complete &amp; Submit Activities
            </h3>
          </div>
          <ul class="guide-list">
            <li>Open a lesson and follow the <strong>5E phases</strong> (Engage → Evaluate) in order.</li>
            <li>Listen to audio, watch instructional videos, and download written notes/worksheets.</li>
            <li>Complete interactive exercises and assessments directly inside the portal—no file uploads needed.</li>
            <li>After submitting a quiz, review your score and question-by-question feedback immediately.</li>
            <li>Join the lesson discussion space to share reflections and reply to peers.</li>
          </ul>
        </section>
      }
    </div>
  `,
  styles: `
    .dashboard {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .welcome-greeting {
      font-size: 0.9rem;
      color: var(--color-muted);
      margin-bottom: 2px;
    }

    .welcome-title {
      font-size: clamp(1.5rem, 3vw, 2rem);
    }

    .welcome-subtitle {
      font-size: 0.95rem;
      color: var(--color-muted);
      margin-top: 4px;
    }

    .featured-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      background: linear-gradient(180deg, var(--color-white) 0%, var(--color-cream) 100%);
    }

    .featured-card__meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }

    .featured-card__duration {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.82rem;
      color: var(--color-muted);
    }

    .featured-card__title {
      font-size: 1.35rem;
    }

    .featured-card__desc {
      font-size: 0.925rem;
      color: var(--color-muted);
    }

    .featured-card__progress {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin: var(--space-1) 0;
    }

    .progress-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--color-forest);
      white-space: nowrap;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-4);
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    .stat-card__icon {
      width: 42px;
      height: 42px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      &--sage {
        background: var(--color-sage-tint);
        color: var(--color-forest);
      }

      &--terracotta {
        background: var(--color-terracotta-tint);
        color: #964f34;
      }
    }

    .stat-card__value {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--color-forest);
      line-height: 1.1;
    }

    .stat-card__label {
      font-size: 0.82rem;
      color: var(--color-muted);
    }

    .section-block {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .section-header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }

    .section-title {
      font-size: 1.15rem;
    }

    .section-link {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-forest);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .module-list,
    .results-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .module-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      text-decoration: none;
      color: inherit;
    }

    .module-item__icon {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-md);
      background: var(--color-cream);
      border: 1px solid var(--color-beige);
      color: var(--color-forest);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .module-item__body {
      flex: 1;
      min-width: 0;
    }

    .module-item__title {
      font-weight: 600;
      color: var(--color-charcoal);
      font-size: 0.95rem;
    }

    .module-item__meta {
      font-size: 0.8rem;
      color: var(--color-muted);
    }

    .module-item__arrow {
      color: var(--color-muted);
      flex-shrink: 0;
    }

    .result-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    .result-row__title {
      font-weight: 600;
      font-size: 0.925rem;
    }

    .result-row__date {
      font-size: 0.82rem;
      color: var(--color-muted);
    }

    .guide-card__head {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--color-forest);
      margin-bottom: var(--space-3);
    }

    .guide-list {
      margin: 0;
      padding-left: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      font-size: 0.875rem;
      color: var(--color-charcoal);
    }
  `,
})
export class StudentDashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly lms = inject(LmsService);

  readonly loading = signal(true);
  readonly lessons = signal<Lesson[]>([]);
  readonly progress = signal<LearnerProgress[]>([]);
  readonly exercises = signal<Exercise[]>([]);
  readonly recentAttempts = signal<AssessmentAttempt[]>([]);

  readonly firstName = computed(() => {
    const name = this.auth.profile()?.full_name?.trim();
    return name ? name.split(' ')[0] : 'Learner';
  });

  readonly greeting = computed(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 18) return 'Good afternoon';
    return 'Good evening';
  });

  readonly featuredLesson = computed(() => {
    const list = this.lessons();
    return list.find((l) => l.is_featured) ?? list[0] ?? null;
  });

  readonly featuredProgressPct = computed(() => {
    const feat = this.featuredLesson();
    if (!feat) return 0;
    const completed = this.progress().filter(
      (p) => p.lesson_id === feat.id && p.completion_status === 'completed'
    ).length;
    return Math.min(100, Math.round((completed / 5) * 100));
  });

  readonly completedPhasesCount = computed(
    () => this.progress().filter((p) => p.completion_status === 'completed').length
  );

  readonly pendingExercises = computed(() => {
    const attemptedIds = new Set(this.recentAttempts().map((a) => a.exercise_id));
    return this.exercises().filter((e) => !attemptedIds.has(e.id));
  });

  async ngOnInit(): Promise<void> {
    try {
      const [lessons, progress, exercises, attempts] = await Promise.all([
        this.lms.getLessons(true),
        this.lms.getMyProgress(),
        this.lms.getExercises({ onlyPublished: true }),
        this.lms.getMyAttempts(),
      ]);
      this.lessons.set(lessons);
      this.progress.set(progress);
      this.exercises.set(exercises);
      this.recentAttempts.set(attempts);
    } finally {
      this.loading.set(false);
    }
  }
}
