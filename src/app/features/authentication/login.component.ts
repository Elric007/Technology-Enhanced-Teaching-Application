import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { LucideBookOpen, LucideLogIn, LucideUserPlus, LucideTriangleAlert } from '@lucide/angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LucideBookOpen, LucideLogIn, LucideUserPlus, LucideTriangleAlert],
  template: `
    <main class="auth-page">
      <div class="auth-container">
        <div class="auth-brand">
          <div class="auth-logo">
            <svg lucideBookOpen [size]="24"></svg>
          </div>
          <h1 class="editorial-heading auth-title">English Learning Portal</h1>
          <p class="auth-subtitle">
            Technology-Enhanced Teaching Application · 5E Guided Learning Space
          </p>
        </div>

        @if (!auth.isConfigured) {
          <div class="alert alert--warning auth-config-alert" role="alert">
            <svg lucideTriangleAlert [size]="20"></svg>
            <div>
              <strong>Supabase connection required.</strong>
              <p>
                Configure <code>supabaseUrl</code> and <code>supabaseAnonKey</code> in
                <code>src/environments/environment.ts</code> (or <code>public/env.js</code>) and
                run the SQL migrations in <code>supabase/migrations/</code> to enable sign-in and
                live data.
              </p>
            </div>
          </div>
        }

        <section class="card auth-card">
          <div class="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mode() === 'login'"
              class="auth-tab"
              [class.active]="mode() === 'login'"
              (click)="setMode('login')"
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="mode() === 'register'"
              class="auth-tab"
              [class.active]="mode() === 'register'"
              (click)="setMode('register')"
            >
              Learner Sign Up
            </button>
          </div>

          @if (errorMsg()) {
            <div class="alert alert--danger" role="alert">{{ errorMsg() }}</div>
          }

          @if (infoMsg()) {
            <div class="alert alert--success" role="status">{{ infoMsg() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            @if (mode() === 'register') {
              <div class="form-group">
                <label class="form-label" for="fullName">
                  Full Name <span class="required">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  class="form-control"
                  formControlName="fullName"
                  placeholder="e.g., Maya Rahman"
                  autocomplete="name"
                />
              </div>
            }

            <div class="form-group">
              <label class="form-label" for="email">
                Email Address <span class="required">*</span>
              </label>
              <input
                id="email"
                type="email"
                class="form-control"
                formControlName="email"
                placeholder="name@university.edu"
                autocomplete="email"
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="password">
                Password <span class="required">*</span>
              </label>
              <input
                id="password"
                type="password"
                class="form-control"
                formControlName="password"
                placeholder="Minimum 6 characters"
                autocomplete="current-password"
              />
            </div>

            <button
              type="submit"
              class="btn btn--primary btn--full"
              [disabled]="submitting() || !auth.isConfigured"
            >
              @if (mode() === 'login') {
                <svg lucideLogIn [size]="18"></svg>
                {{ submitting() ? 'Signing in...' : 'Sign In' }}
              } @else {
                <svg lucideUserPlus [size]="18"></svg>
                {{ submitting() ? 'Creating account...' : 'Create Learner Account' }}
              }
            </button>
          </form>

          <p class="auth-footnote">
            Private academic portal. New registrations are assigned the Learner role by default.
            Administrators and lecturers sign in with credentials provisioned by the course team.
          </p>
        </section>
      </div>
    </main>
  `,
  styles: `
    .auth-page {
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-5);
      background: var(--color-ivory);
    }

    .auth-container {
      width: 100%;
      max-width: 440px;
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }

    .auth-brand {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
    }

    .auth-logo {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-lg);
      background: var(--color-forest);
      color: var(--color-white);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: var(--space-1);
    }

    .auth-title {
      font-size: 1.65rem;
    }

    .auth-subtitle {
      font-size: 0.9rem;
      color: var(--color-muted);
    }

    .auth-config-alert code {
      font-size: 0.8rem;
      background: rgba(52, 56, 50, 0.08);
      padding: 1px 4px;
      border-radius: 4px;
    }

    .auth-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-6);
    }

    .auth-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      background: var(--color-cream);
      padding: 4px;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-beige);
    }

    .auth-tab {
      min-height: 40px;
      border: none;
      background: transparent;
      border-radius: var(--radius-sm);
      font-family: var(--font-sans);
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-muted);
      cursor: pointer;
      transition: background-color var(--transition-fast), color var(--transition-fast);

      &.active {
        background: var(--color-white);
        color: var(--color-forest);
        font-weight: 600;
        box-shadow: var(--shadow-xs);
      }
    }

    .auth-footnote {
      font-size: 0.8rem;
      color: var(--color-muted);
      text-align: center;
      line-height: 1.5;
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly mode = signal<'login' | 'register'>('login');
  readonly submitting = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly infoMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  setMode(m: 'login' | 'register'): void {
    this.mode.set(m);
    this.errorMsg.set(null);
    this.infoMsg.set(null);
  }

  async submit(): Promise<void> {
    this.errorMsg.set(null);
    this.infoMsg.set(null);

    const { fullName, email, password } = this.form.getRawValue();
    if (this.mode() === 'register' && !fullName.trim()) {
      this.errorMsg.set('Please enter your full name.');
      return;
    }
    if (this.form.controls.email.invalid || this.form.controls.password.invalid) {
      this.errorMsg.set('Please enter a valid email and a password of at least 6 characters.');
      return;
    }

    this.submitting.set(true);
    try {
      if (this.mode() === 'login') {
        const res = await this.auth.signIn(email, password);
        if (res.error) {
          this.errorMsg.set(res.error);
          return;
        }
        this.toast.success('Welcome back!');
        await this.router.navigate([this.auth.isAdmin() ? '/admin' : '/student']);
      } else {
        const res = await this.auth.signUp(email, password, fullName);
        if (res.error) {
          this.errorMsg.set(res.error);
          return;
        }
        if (res.needsEmailConfirmation) {
          this.infoMsg.set(
            'Account created! Please check your email inbox to confirm your address before signing in.'
          );
          this.mode.set('login');
        } else {
          this.toast.success('Account created! Welcome to English Learning Portal.');
          await this.router.navigate(['/student']);
        }
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
