import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { LmsService } from '../../core/services/lms.service';
import { LearningResource } from '../interfaces/models';
import {
  LucideHeadphones,
  LucideVideo,
  LucideFileText,
  LucideDownload,
  LucideExternalLink,
  LucideChevronDown,
  LucideChevronUp,
} from '@lucide/angular';

@Component({
  selector: 'app-resource-viewer',
  standalone: true,
  imports: [
    LucideHeadphones,
    LucideVideo,
    LucideFileText,
    LucideDownload,
    LucideExternalLink,
    LucideChevronDown,
    LucideChevronUp,
  ],
  template: `
    <article class="resource-card card">
      <header class="resource-card__header">
        <div class="resource-card__icon" [class]="'icon--' + resource.resource_type.toLowerCase()">
          @switch (resource.resource_type) {
            @case ('AUDIO') {
              <svg lucideHeadphones [size]="20"></svg>
            }
            @case ('VIDEO') {
              <svg lucideVideo [size]="20"></svg>
            }
            @default {
              <svg lucideFileText [size]="20"></svg>
            }
          }
        </div>

        <div class="resource-card__meta">
          <div class="resource-card__title-row">
            <h4 class="resource-card__title">{{ resource.title }}</h4>
            @if (resource.document_category) {
              <span class="badge badge--cream">{{ resource.document_category }}</span>
            }
          </div>
          @if (resource.description) {
            <p class="resource-card__desc">{{ resource.description }}</p>
          }
          <span class="resource-card__fileinfo">
            {{ resource.original_filename }} · {{ formatBytes(resource.file_size) }}
          </span>
        </div>
      </header>

      @if (resource.instructions) {
        <div class="resource-card__instructions">
          <strong>Instructions:</strong> {{ resource.instructions }}
        </div>
      }

      @if (errorMsg()) {
        <div class="alert alert--danger">{{ errorMsg() }}</div>
      } @else if (loading()) {
        <div class="skeleton" style="height: 52px; width: 100%;"></div>
      } @else if (signedUrl()) {
        @switch (resource.resource_type) {
          @case ('AUDIO') {
            <div class="media-box">
              <audio controls preload="metadata" [src]="signedUrl()!" class="audio-el">
                Your browser does not support audio playback.
              </audio>
              @if (resource.transcript) {
                <button
                  type="button"
                  class="btn btn--ghost btn--sm transcript-toggle"
                  (click)="showTranscript.set(!showTranscript())"
                >
                  @if (showTranscript()) {
                    <svg lucideChevronUp [size]="16"></svg>
                    Hide Transcript
                  } @else {
                    <svg lucideChevronDown [size]="16"></svg>
                    Read Transcript
                  }
                </button>
                @if (showTranscript()) {
                  <div class="transcript-box">{{ resource.transcript }}</div>
                }
              }
            </div>
          }
          @case ('VIDEO') {
            <div class="media-box">
              <video
                controls
                playsinline
                preload="metadata"
                [src]="signedUrl()!"
                class="video-el"
                crossorigin="anonymous"
              >
                @if (captionsUrl()) {
                  <track
                    kind="captions"
                    label="English Captions"
                    srclang="en"
                    [src]="captionsUrl()!"
                    default
                  />
                }
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          }
          @case ('DOCUMENT') {
            <div class="doc-actions">
              @if (isPdf) {
                <a
                  [href]="signedUrl()!"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn--secondary btn--sm"
                >
                  <svg lucideExternalLink [size]="16"></svg>
                  Open PDF
                </a>
              }
              <a
                [href]="signedUrl()!"
                [download]="resource.original_filename"
                class="btn btn--primary btn--sm"
              >
                <svg lucideDownload [size]="16"></svg>
                Download File
              </a>
            </div>
          }
        }
      }

      @if (resource.attribution) {
        <footer class="resource-card__attribution">
          Attribution: {{ resource.attribution }}
        </footer>
      }
    </article>
  `,
  styles: `
    .resource-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    .resource-card__header {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
    }

    .resource-card__icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: var(--color-cream);
      color: var(--color-forest);
      border: 1px solid var(--color-beige);

      &.icon--audio {
        background: var(--color-sage-tint);
      }

      &.icon--video {
        background: var(--color-terracotta-tint);
        color: #964f34;
      }
    }

    .resource-card__meta {
      flex: 1;
      min-width: 0;
    }

    .resource-card__title-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .resource-card__title {
      font-family: var(--font-sans);
      font-size: 1rem;
      font-weight: 600;
      color: var(--color-charcoal);
    }

    .resource-card__desc {
      font-size: 0.875rem;
      color: var(--color-muted);
      margin-top: 2px;
    }

    .resource-card__fileinfo {
      display: inline-block;
      font-size: 0.78rem;
      color: var(--color-muted-light);
      margin-top: 4px;
    }

    .resource-card__instructions {
      font-size: 0.875rem;
      padding: var(--space-3);
      background: var(--color-ivory);
      border-left: 3px solid var(--color-sage);
      border-radius: var(--radius-sm);
    }

    .media-box {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .audio-el {
      width: 100%;
      height: 44px;
      border-radius: var(--radius-md);
    }

    .video-el {
      width: 100%;
      max-height: 420px;
      border-radius: var(--radius-md);
      background: #1d211e;
    }

    .transcript-toggle {
      align-self: flex-start;
    }

    .transcript-box {
      padding: var(--space-3);
      background: var(--color-cream);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
      font-size: 0.875rem;
      line-height: 1.65;
      white-space: pre-wrap;
    }

    .doc-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .resource-card__attribution {
      font-size: 0.78rem;
      color: var(--color-muted);
      border-top: 1px solid var(--color-beige-subtle);
      padding-top: var(--space-2);
    }
  `,
})
export class ResourceViewerComponent implements OnInit {
  private readonly lms = inject(LmsService);

  @Input({ required: true }) resource!: LearningResource;

  readonly signedUrl = signal<string | null>(null);
  readonly captionsUrl = signal<string | null>(null);
  readonly loading = signal<boolean>(true);
  readonly errorMsg = signal<string | null>(null);
  readonly showTranscript = signal<boolean>(false);

  get isPdf(): boolean {
    return (
      this.resource.mime_type === 'application/pdf' ||
      this.resource.original_filename.toLowerCase().endsWith('.pdf')
    );
  }

  async ngOnInit(): Promise<void> {
    try {
      const url = await this.lms.getSignedUrl(this.resource.storage_path);
      this.signedUrl.set(url);

      if (this.resource.captions_path) {
        const capUrl = await this.lms.getSignedUrl(this.resource.captions_path);
        this.captionsUrl.set(capUrl);
      }
    } catch (err: unknown) {
      this.errorMsg.set(
        err instanceof Error ? err.message : 'Unable to load media resource.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  formatBytes(bytes: number): string {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
