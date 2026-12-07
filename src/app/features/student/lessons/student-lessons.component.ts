import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LmsService } from '../../../core/services/lms.service';
import { LearnerProgress, Lesson } from '../../../shared/interfaces/models';
import { LucideClock, LucideArrowRight } from "@lucide/angular";

@Component({
  selector: 'app-student-lessons',
  standalone: true,
  imports: [RouterLink, LucideClock, LucideArrowRight],
  template: `
    <div class="lessons-page">
      <header class="page-head">
        <h1 class="editorial-heading">Learning Modules</h1>
        <p class="page-subtitle">
          Select a lesson to explore its 5E instructional phases, media resources, and activities.
        </p>
      </header>

      @if (loading()) {
        <div class="skeleton" style="height: 130px;"></div>
        <div class="skeleton" style="height: 130px;"></div>
      } @else if (lessons().length === 0) {
        <div class="card card--cream">
          <p>No published lessons are currently available.</p>
        </div>
      } @else {
        <div class="lesson-grid">
          @for (lesson of lessons(); track lesson.id; let idx = $index) {
            <a [routerLink]="['/student/lessons', lesson.id]" class="card card--interactive lesson-card">
              <div class="lesson-card__top">
                <span class="badge badge--sage">Lesson {{ idx + 1 }}</span>
                <span class="lesson-card__dur">
                  <svg lucideClock [size]="14" ></svg>
                  {{ lesson.estimated_duration }}
                </span>
              </div>

              <h2 class="editorial-heading lesson-card__title">{{ lesson.title }}</h2>
              <p class="lesson-card__desc">{{ lesson.description }}</p>

              <div class="lesson-card__footer">
                <div class="lesson-card__prog">
                  <div class="progress-track">
                    <div class="progress-fill" [style.width.%]="getLessonPct(lesson.id)"></div>
                  </div>
                  <span class="pct-text">{{ getLessonPct(lesson.id) }}%</span>
                </div>
                <span class="open-link">
                  Open <svg lucideArrowRight [size]="16" ></svg>
                </span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .lessons-page {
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

    .lesson-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);

      @media (min-width: 720px) {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    .lesson-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      text-decoration: none;
      color: inherit;
    }

    .lesson-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .lesson-card__dur {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.8rem;
      color: var(--color-muted);
    }

    .lesson-card__title {
      font-size: 1.2rem;
    }

    .lesson-card__desc {
      font-size: 0.9rem;
      color: var(--color-muted);
      flex: 1;
    }

    .lesson-card__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding-top: var(--space-2);
      border-top: 1px solid var(--color-beige-subtle);
    }

    .lesson-card__prog {
      flex: 1;
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .pct-text {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-forest);
    }

    .open-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-forest);
    }
  `,
})
export class StudentLessonsComponent implements OnInit {
  private readonly lms = inject(LmsService);
  readonly loading = signal(true);
  readonly lessons = signal<Lesson[]>([]);
  readonly progress = signal<LearnerProgress[]>([]);

  async ngOnInit(): Promise<void> {
    try {
      const [lessons, progress] = await Promise.all([
        this.lms.getLessons(true),
        this.lms.getMyProgress(),
      ]);
      this.lessons.set(lessons);
      this.progress.set(progress);
    } finally {
      this.loading.set(false);
    }
  }

  getLessonPct(lessonId: string): number {
    const done = this.progress().filter(
      (p) => p.lesson_id === lessonId && p.completion_status === 'completed'
    ).length;
    return Math.min(100, Math.round((done / 5) * 100));
  }
}
