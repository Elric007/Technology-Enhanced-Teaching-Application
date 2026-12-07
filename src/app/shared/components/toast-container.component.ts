import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';
import {
  LucideCircleCheck,
  LucideCircleAlert,
  LucideInfo,
  LucideX,
} from '@lucide/angular';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideCircleCheck, LucideCircleAlert, LucideInfo, LucideX],
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="true">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast--' + toast.type" role="status">
          @switch (toast.type) {
            @case ('success') {
              <svg lucideCircleCheck [size]="18"></svg>
            }
            @case ('error') {
              <svg lucideCircleAlert [size]="18"></svg>
            }
            @default {
              <svg lucideInfo [size]="18"></svg>
            }
          }
          <span class="toast__text">{{ toast.text }}</span>
          <button
            type="button"
            class="toast__close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <svg lucideX [size]="16"></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: min(380px, calc(100vw - 2rem));
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.75rem 1rem;
      border-radius: var(--radius-md);
      background: var(--color-white);
      border: 1px solid var(--color-beige);
      box-shadow: var(--shadow-md);
      font-size: 0.875rem;
      color: var(--color-charcoal);

      &--success {
        border-color: rgba(70, 107, 76, 0.35);
        background: var(--color-success-bg);
        color: var(--color-success);
      }

      &--error {
        border-color: rgba(166, 75, 62, 0.35);
        background: var(--color-danger-bg);
        color: var(--color-danger);
      }

      &--warning {
        border-color: rgba(158, 106, 50, 0.35);
        background: var(--color-warning-bg);
        color: var(--color-warning);
      }
    }

    .toast__text {
      flex: 1;
      line-height: 1.4;
    }

    .toast__close {
      background: none;
      border: none;
      padding: 4px;
      cursor: pointer;
      color: inherit;
      opacity: 0.75;
      display: inline-flex;

      &:hover {
        opacity: 1;
      }
    }
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
