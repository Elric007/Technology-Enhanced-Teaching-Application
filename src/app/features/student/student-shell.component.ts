import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LucideHome, LucideBookOpen, LucideMessageSquare, LucideBarChart2, LucideLogOut, LucideShield } from "@lucide/angular";

@Component({
  selector: 'app-student-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideHome, LucideBookOpen, LucideMessageSquare, LucideBarChart2, LucideLogOut, LucideShield],
  template: `
    <div class="student-layout">
      <header class="topbar">
        <div class="topbar__inner">
          <a routerLink="/student" class="brand">
            <span class="brand__mark">
              <svg lucideBookOpen [size]="18" ></svg>
            </span>
            <span class="brand__name">English Learning Portal</span>
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">
            <a
              routerLink="/student"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="desktop-nav__link"
            >
              Home
            </a>
            <a routerLink="/student/lessons" routerLinkActive="active" class="desktop-nav__link">
              Lessons
            </a>
            <a routerLink="/student/discussions" routerLinkActive="active" class="desktop-nav__link">
              Discussions
            </a>
            <a routerLink="/student/progress" routerLinkActive="active" class="desktop-nav__link">
              Progress &amp; Guide
            </a>
          </nav>

          <div class="topbar__actions">
            @if (auth.isAdmin()) {
              <a routerLink="/admin" class="btn btn--secondary btn--sm">
                <svg lucideShield [size]="15" ></svg>
                <span class="hide-sm">Admin</span>
              </a>
            }
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              (click)="auth.signOut()"
              aria-label="Sign out"
            >
              <svg lucideLogOut [size]="16" ></svg>
              <span class="hide-sm">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main class="student-main">
        <div class="student-container">
          <router-outlet />
        </div>
      </main>

      <!-- Mobile Bottom Navigation -->
      <nav class="bottom-nav" aria-label="Mobile navigation">
        <a
          routerLink="/student"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: true }"
          class="bottom-nav__item"
        >
          <svg lucideHome [size]="20" ></svg>
          <span>Home</span>
        </a>
        <a routerLink="/student/lessons" routerLinkActive="active" class="bottom-nav__item">
          <svg lucideBookOpen [size]="20" ></svg>
          <span>Lessons</span>
        </a>
        <a routerLink="/student/discussions" routerLinkActive="active" class="bottom-nav__item">
          <svg lucideMessageSquare [size]="20" ></svg>
          <span>Discuss</span>
        </a>
        <a routerLink="/student/progress" routerLinkActive="active" class="bottom-nav__item">
          <svg lucideBarChart2 [size]="20" ></svg>
          <span>Progress</span>
        </a>
      </nav>
    </div>
  `,
  styles: `
    .student-layout {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      background: var(--color-ivory);
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(248, 246, 240, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--color-beige);
      height: var(--topbar-height);
    }

    .topbar__inner {
      max-width: var(--max-width-student);
      margin: 0 auto;
      height: 100%;
      padding: 0 var(--space-4);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      text-decoration: none;
      color: var(--color-forest);
      font-family: var(--font-serif);
      font-weight: 700;
      font-size: 1.05rem;
    }

    .brand__mark {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: var(--color-forest);
      color: var(--color-white);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .desktop-nav {
      display: none;
      align-items: center;
      gap: var(--space-1);

      @media (min-width: 768px) {
        display: flex;
      }
    }

    .desktop-nav__link {
      padding: 0.45rem 0.85rem;
      border-radius: var(--radius-md);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--color-muted);
      transition: background-color var(--transition-fast), color var(--transition-fast);

      &:hover {
        color: var(--color-forest);
        background: var(--color-sage-tint);
      }

      &.active {
        color: var(--color-forest);
        background: var(--color-cream);
        font-weight: 600;
      }
    }

    .topbar__actions {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .hide-sm {
      @media (max-width: 639px) {
        display: none;
      }
    }

    .student-main {
      flex: 1;
      padding: var(--space-5) var(--space-4) calc(var(--bottom-nav-height) + var(--space-6) + env(safe-area-inset-bottom));

      @media (min-width: 768px) {
        padding: var(--space-8) var(--space-6);
      }
    }

    .student-container {
      max-width: var(--max-width-student);
      margin: 0 auto;
    }

    .bottom-nav {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 40;
      height: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom));
      padding-bottom: env(safe-area-inset-bottom);
      background: var(--color-white);
      border-top: 1px solid var(--color-beige);
      display: grid;
      grid-template-columns: repeat(4, 1fr);

      @media (min-width: 768px) {
        display: none;
      }
    }

    .bottom-nav__item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      text-decoration: none;
      color: var(--color-muted);
      font-size: 0.72rem;
      font-weight: 500;

      &.active {
        color: var(--color-forest);
        font-weight: 600;
      }
    }
  `,
})
export class StudentShellComponent {
  readonly auth = inject(AuthService);
}
