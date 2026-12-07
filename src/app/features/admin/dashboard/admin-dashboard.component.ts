import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LmsService } from '../../../core/services/lms.service';
import { LucideBookOpen, LucideHeadphones, LucideVideo, LucideFileText, LucideUsers, LucideClipboardCheck, LucideArrowRight } from "@lucide/angular";

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, LucideBookOpen, LucideHeadphones, LucideVideo, LucideFileText, LucideUsers, LucideClipboardCheck, LucideArrowRight],
  template: `
    <div class="admin-dash">
      <header class="page-head">
        <h1 class="editorial-heading">Admin Overview</h1>
        <p class="page-subtitle">
          Manage lessons, 5E instructional phases, media uploads, assessments, and learner progress.
        </p>
      </header>

      @if (loading()) {
        <div class="stats-grid">
          <div class="skeleton" style="height: 100px;"></div>
          <div class="skeleton" style="height: 100px;"></div>
          <div class="skeleton" style="height: 100px;"></div>
          <div class="skeleton" style="height: 100px;"></div>
        </div>
      } @else {
        <section class="stats-grid">
          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Total Lessons</span>
              <svg lucideBookOpen [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().totalLessons }}</div>
            <div class="stat-box__sub">{{ stats().publishedLessons }} published</div>
          </div>

          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Learners</span>
              <svg lucideUsers [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().totalStudents }}</div>
            <div class="stat-box__sub">Registered accounts</div>
          </div>

          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Audio Materials</span>
              <svg lucideHeadphones [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().audioCount }}</div>
            <div class="stat-box__sub">Compulsory: min 1</div>
          </div>

          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Video Materials</span>
              <svg lucideVideo [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().videoCount }}</div>
            <div class="stat-box__sub">Compulsory: min 1</div>
          </div>

          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Written Resources</span>
              <svg lucideFileText [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().documentCount }}</div>
            <div class="stat-box__sub">Compulsory: min 2</div>
          </div>

          <div class="card stat-box">
            <div class="stat-box__top">
              <span class="stat-box__label">Assessment Attempts</span>
              <svg lucideClipboardCheck [size]="18" ></svg>
            </div>
            <div class="stat-box__val">{{ stats().attemptCount }}</div>
            <div class="stat-box__sub">Graded submissions</div>
          </div>
        </section>

        <section class="card card--cream quick-actions">
          <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-3);">
            Quick Content Actions
          </h2>
          <div class="action-grid">
            <a routerLink="/admin/lessons" class="btn btn--primary btn--sm">
              Manage Lessons &amp; 5E Phases
              <svg lucideArrowRight [size]="15" ></svg>
            </a>
            <a routerLink="/admin/media/audio" class="btn btn--secondary btn--sm">
              Upload Audio
            </a>
            <a routerLink="/admin/media/video" class="btn btn--secondary btn--sm">
              Upload Video
            </a>
            <a routerLink="/admin/media/document" class="btn btn--secondary btn--sm">
              Upload Written Resource
            </a>
            <a routerLink="/admin/exercises" class="btn btn--secondary btn--sm">
              Manage Exercises &amp; Quizzes
            </a>
          </div>
        </section>
      }
    </div>
  `,
  styles: `
    .admin-dash {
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

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: var(--space-4);
    }

    .stat-box {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .stat-box__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--color-muted);
      font-size: 0.85rem;
      font-weight: 500;
    }

    .stat-box__val {
      font-family: var(--font-serif);
      font-size: 1.85rem;
      font-weight: 700;
      color: var(--color-forest);
      line-height: 1.1;
    }

    .stat-box__sub {
      font-size: 0.78rem;
      color: var(--color-muted);
    }

    .action-grid {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
  `,
})
export class AdminDashboardComponent implements OnInit {
  private readonly lms = inject(LmsService);
  readonly loading = signal(true);
  readonly stats = signal({
    totalLessons: 0,
    publishedLessons: 0,
    totalStudents: 0,
    audioCount: 0,
    videoCount: 0,
    documentCount: 0,
    attemptCount: 0,
  });

  async ngOnInit(): Promise<void> {
    try {
      const [lessons, resources, profiles, attempts] = await Promise.all([
        this.lms.getLessons(false),
        this.lms.getResources(),
        this.lms.getAllProfiles(),
        this.lms.getAllAttemptsAdmin(),
      ]);

      this.stats.set({
        totalLessons: lessons.length,
        publishedLessons: lessons.filter((l) => l.status === 'published').length,
        totalStudents: profiles.filter((p) => p.role !== 'admin').length,
        audioCount: resources.filter((r) => r.resource_type === 'AUDIO').length,
        videoCount: resources.filter((r) => r.resource_type === 'VIDEO').length,
        documentCount: resources.filter((r) => r.resource_type === 'DOCUMENT').length,
        attemptCount: attempts.length,
      });
    } finally {
      this.loading.set(false);
    }
  }
}
