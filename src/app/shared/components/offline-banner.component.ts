import { Component, inject } from '@angular/core';
import { NetworkService } from '../../core/services/network.service';
import { LucideWifiOff } from '@lucide/angular';

@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [LucideWifiOff],
  template: `
    @if (!network.isOnline()) {
      <div class="offline-banner" role="status">
        <svg lucideWifiOff [size]="16"></svg>
        <span>
          You are currently offline. Cached pages remain readable, but authentication, media
          streaming, and assessment submissions require an internet connection.
        </span>
      </div>
    }
  `,
  styles: `
    .offline-banner {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: var(--color-warning-bg);
      color: var(--color-warning);
      border-bottom: 1px solid rgba(158, 106, 50, 0.25);
      font-size: 0.85rem;
      text-align: center;
    }
  `,
})
export class OfflineBannerComponent {
  readonly network = inject(NetworkService);
}
