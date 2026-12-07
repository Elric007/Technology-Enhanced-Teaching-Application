import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LucideLayoutDashboard, LucideBookOpen, LucideHeadphones, LucideVideo, LucideFileText, LucideClipboardList, LucideMessageSquare, LucideBarChart2, LucideSettings, LucideLogOut, LucideEye, LucideMenu, LucideX } from "@lucide/angular";

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideLayoutDashboard, LucideBookOpen, LucideHeadphones, LucideVideo, LucideFileText, LucideClipboardList, LucideMessageSquare, LucideBarChart2, LucideSettings, LucideLogOut, LucideEye, LucideMenu, LucideX],
  template: `
    <div class="admin-layout">
      <header class="admin-topbar">
        <div class="admin-topbar__left">
          <button
            type="button"
            class="btn btn--ghost btn--sm menu-btn"
            (click)="mobileNavOpen.set(!mobileNavOpen())"
            aria-label="Toggle admin navigation"
          >
            @if (mobileNavOpen()) { <svg lucideX [size]="20" ></svg> } @else { <svg lucideMenu [size]="20" ></svg> }
          </button>
          <a routerLink="/admin" class="brand">
            <span class="brand__name">English Learning Portal</span>
            <span class="badge badge--forest">Admin</span>
          </a>
        </div>

        <div class="admin-topbar__right">
          <a routerLink="/student" class="btn btn--secondary btn--sm">
            <svg lucideEye [size]="15" ></svg>
            <span class="hide-sm">Student View</span>
          </a>
          <button type="button" class="btn btn--ghost btn--sm" (click)="auth.signOut()">
            <svg lucideLogOut [size]="16" ></svg>
            <span class="hide-sm">Sign out</span>
          </button>
        </div>
      </header>

      <div class="admin-body">
        <aside class="admin-sidebar" [class.open]="mobileNavOpen()">
          <nav class="sidebar-nav" aria-label="Admin navigation" (click)="mobileNavOpen.set(false)">
            <a
              routerLink="/admin"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
              class="sidebar-link"
            >
              <svg lucideLayoutDashboard [size]="18" ></svg>
              <span>Dashboard</span>
            </a>
            <a routerLink="/admin/lessons" routerLinkActive="active" class="sidebar-link">
              <svg lucideBookOpen [size]="18" ></svg>
              <span>Lessons &amp; 5E Phases</span>
            </a>
            <a
              routerLink="/admin/media/audio"
              routerLinkActive="active"
              class="sidebar-link"
            >
              <svg lucideHeadphones [size]="18" ></svg>
              <span>Audio Resources</span>
            </a>
            <a
              routerLink="/admin/media/video"
              routerLinkActive="active"
              class="sidebar-link"
            >
              <svg lucideVideo [size]="18" ></svg>
              <span>Video Resources</span>
            </a>
            <a
              routerLink="/admin/media/document"
              routerLinkActive="active"
              class="sidebar-link"
            >
              <svg lucideFileText [size]="18" ></svg>
              <span>Written Resources</span>
            </a>
            <a routerLink="/admin/exercises" routerLinkActive="active" class="sidebar-link">
              <svg lucideClipboardList [size]="18" ></svg>
              <span>Exercises &amp; Quizzes</span>
            </a>
            <a routerLink="/admin/discussions" routerLinkActive="active" class="sidebar-link">
              <svg lucideMessageSquare [size]="18" ></svg>
              <span>Discussions</span>
            </a>
            <a routerLink="/admin/results" routerLinkActive="active" class="sidebar-link">
              <svg lucideBarChart2 [size]="18" ></svg>
              <span>Student Results</span>
            </a>
            <a routerLink="/admin/settings" routerLinkActive="active" class="sidebar-link">
              <svg lucideSettings [size]="18" ></svg>
              <span>Settings</span>
            </a>
          </nav>
        </aside>

        <main class="admin-main">
          <div class="admin-container">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `,
  styles: `
    .admin-layout {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      background: var(--color-ivory);
    }

    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      height: var(--topbar-height);
      background: var(--color-white);
      border-bottom: 1px solid var(--color-beige);
      padding: 0 var(--space-4);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .admin-topbar__left,
    .admin-topbar__right {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .menu-btn {
      @media (min-width: 900px) {
        display: none;
      }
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

    .hide-sm {
      @media (max-width: 639px) {
        display: none;
      }
    }

    .admin-body {
      flex: 1;
      display: flex;
      position: relative;
    }

    .admin-sidebar {
      width: 248px;
      flex-shrink: 0;
      background: var(--color-cream);
      border-right: 1px solid var(--color-beige);
      padding: var(--space-4) var(--space-3);

      @media (max-width: 899px) {
        position: fixed;
        top: var(--topbar-height);
        left: 0;
        bottom: 0;
        z-index: 35;
        transform: translateX(-100%);
        transition: transform var(--transition-base);
        box-shadow: var(--shadow-md);

        &.open {
          transform: translateX(0);
        }
      }
    }

    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .sidebar-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: 0.65rem 0.875rem;
      border-radius: var(--radius-md);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--color-charcoal);
      transition: background-color var(--transition-fast), color var(--transition-fast);

      &:hover {
        background: var(--color-sage-tint);
        color: var(--color-forest);
      }

      &.active {
        background: var(--color-forest);
        color: var(--color-white);
      }
    }

    .admin-main {
      flex: 1;
      min-width: 0;
      padding: var(--space-5) var(--space-4);

      @media (min-width: 900px) {
        padding: var(--space-6) var(--space-8);
      }
    }

    .admin-container {
      max-width: var(--max-width-admin);
      margin: 0 auto;
    }
  `,
})
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  readonly mobileNavOpen = signal(false);
}
