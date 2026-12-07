import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';
import { OfflineBannerComponent } from './shared/components/offline-banner.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  imports: [RouterOutlet, OfflineBannerComponent, ToastContainerComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly swUpdate = inject(SwUpdate, { optional: true });
  protected readonly title = signal('English Learning Portal');

  ngOnInit(): void {
    if (this.swUpdate?.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
        .subscribe(() => {
          document.location.reload();
        });
    }
  }
}
