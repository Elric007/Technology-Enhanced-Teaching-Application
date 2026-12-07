import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OfflineBannerComponent } from './shared/components/offline-banner.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  imports: [RouterOutlet, OfflineBannerComponent, ToastContainerComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('English Learning Portal');
}
