import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  LearningObjective,
  LearningResource,
  Lesson,
  LessonPhase,
  PublishStatus,
  ResourceType,
} from '../../../shared/interfaces/models';
import { LucideUploadCloud, LucideTrash2, LucideSquarePen, LucideExternalLink, LucideRefreshCw } from "@lucide/angular";

@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [FormsModule, LucideUploadCloud, LucideTrash2, LucideSquarePen, LucideExternalLink, LucideRefreshCw],
  template: `
    <div class="admin-media">
      <header class="page-head">
        <h1 class="editorial-heading">{{ pageTitle() }}</h1>
        <p class="page-subtitle">{{ pageSubtitle() }}</p>
      </header>

      <div class="media-layout">
        <!-- Upload / Edit Form -->
        <section class="card upload-card">
          <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-4);">
            {{ editingId() ? 'Edit Resource Metadata' : 'Upload New ' + typeLabel() }}
          </h2>

          <form (ngSubmit)="submit()">
            <div class="form-group">
              <label class="form-label" for="rTitle">
                Resource Title <span class="required">*</span>
              </label>
              <input
                id="rTitle"
                name="rTitle"
                type="text"
                class="form-control"
                [(ngModel)]="form.title"
                placeholder="e.g., Everyday Expressions Audio Guide"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="rLesson">
                Lesson <span class="required">*</span>
              </label>
              <select
                id="rLesson"
                name="rLesson"
                class="form-control"
                [(ngModel)]="form.lesson_id"
                (ngModelChange)="onLessonChange($event)"
                required
              >
                <option value="">Select lesson...</option>
                @for (l of lessons(); track l.id) {
                  <option [value]="l.id">{{ l.title }}</option>
                }
              </select>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="rPhase">5E Phase</label>
                <select
                  id="rPhase"
                  name="rPhase"
                  class="form-control"
                  [(ngModel)]="form.phase_id"
                >
                  <option value="">All / General</option>
                  @for (p of phases(); track p.id) {
                    <option [value]="p.id">{{ p.phase_type }} — {{ p.title }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="rObj">Learning Objective</label>
                <select
                  id="rObj"
                  name="rObj"
                  class="form-control"
                  [(ngModel)]="form.objective_id"
                >
                  <option value="">Optional...</option>
                  @for (o of objectives(); track o.id) {
                    <option [value]="o.id">{{ o.objective_text }}</option>
                  }
                </select>
              </div>
            </div>

            @if (resourceType() === 'DOCUMENT') {
              <div class="form-group">
                <label class="form-label" for="rCat">Document Category</label>
                <select
                  id="rCat"
                  name="rCat"
                  class="form-control"
                  [(ngModel)]="form.document_category"
                >
                  <option value="Learner Notes">Learner Notes</option>
                  <option value="Worksheet">Worksheet</option>
                  <option value="Activity Guide">Activity Guide</option>
                  <option value="Digital Module">Digital Module</option>
                  <option value="Infographic">Infographic</option>
                  <option value="Case Study">Case Study</option>
                  <option value="Rubric">Rubric</option>
                  <option value="Reflection Sheet">Reflection Sheet</option>
                </select>
              </div>
            }

            <div class="form-group">
              <label class="form-label" for="rDesc">Description</label>
              <textarea
                id="rDesc"
                name="rDesc"
                class="form-control"
                rows="2"
                [(ngModel)]="form.description"
              ></textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="rInstr">Learner Instructions</label>
              <textarea
                id="rInstr"
                name="rInstr"
                class="form-control"
                rows="2"
                [(ngModel)]="form.instructions"
                placeholder="Tell learners what to listen/watch/read for..."
              ></textarea>
            </div>

            @if (resourceType() === 'AUDIO') {
              <div class="form-group">
                <label class="form-label" for="rTranscript">Optional Audio Transcript</label>
                <textarea
                  id="rTranscript"
                  name="rTranscript"
                  class="form-control"
                  rows="3"
                  [(ngModel)]="form.transcript"
                  placeholder="Paste transcript for accessibility..."
                ></textarea>
              </div>
            }

            @if (!editingId()) {
              <div class="form-group">
                <label class="form-label">
                  File Upload <span class="required">*</span>
                </label>
                <div
                  class="dropzone"
                  [class.dragging]="isDragging()"
                  (dragover)="onDragOver($event)"
                  (dragleave)="isDragging.set(false)"
                  (drop)="onDrop($event)"
                  (click)="fileInput.click()"
                >
                  <input
                    #fileInput
                    type="file"
                    [accept]="acceptAttr()"
                    (change)="onFileSelected($event)"
                    hidden
                  />
                  <svg lucideUploadCloud [size]="26" ></svg>
                  @if (selectedFile()) {
                    <div class="dropzone__file">{{ selectedFile()!.name }}</div>
                    <span class="dropzone__hint">
                      {{ (selectedFile()!.size / (1024 * 1024)).toFixed(2) }} MB · Click to change
                    </span>
                  } @else {
                    <div class="dropzone__title">Drag and drop a file here, or click to browse</div>
                    <span class="dropzone__hint">{{ acceptedHint() }} (max 100 MB)</span>
                  }
                </div>
              </div>

              @if (resourceType() === 'VIDEO') {
                <div class="form-group">
                  <label class="form-label" for="capFile">Optional Captions (.vtt)</label>
                  <input
                    id="capFile"
                    type="file"
                    accept=".vtt,text/vtt"
                    class="form-control"
                    (change)="onCaptionsSelected($event)"
                  />
                </div>
              }
            }

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="rOrder">Display Order</label>
                <input
                  id="rOrder"
                  name="rOrder"
                  type="number"
                  min="1"
                  class="form-control"
                  [(ngModel)]="form.display_order"
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="rStatus">Publication Status</label>
                <select
                  id="rStatus"
                  name="rStatus"
                  class="form-control"
                  [(ngModel)]="form.status"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="rAttr">Copyright / Attribution (Optional)</label>
              <input
                id="rAttr"
                name="rAttr"
                type="text"
                class="form-control"
                [(ngModel)]="form.attribution"
                placeholder="e.g., Original recording by Group 3 TESL Team"
              />
            </div>

            @if (uploadProgress() > 0 && uploadProgress() < 100) {
              <div style="margin-bottom: var(--space-3);">
                <div class="progress-track">
                  <div class="progress-fill" [style.width.%]="uploadProgress()"></div>
                </div>
                <span class="form-hint">Uploading... {{ uploadProgress() }}%</span>
              </div>
            }

            <div style="display: flex; gap: var(--space-2); justify-content: flex-end;">
              @if (editingId()) {
                <button type="button" class="btn btn--secondary btn--sm" (click)="resetForm()">
                  Cancel Edit
                </button>
              }
              <button type="submit" class="btn btn--primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : editingId() ? 'Update Metadata' : 'Save & Upload Resource' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Existing Resources List -->
        <section class="resources-list-col">
          <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-3);">
            Your {{ typeLabel() }} Resources ({{ resources().length }})
          </h2>

          @if (loading()) {
            <div class="skeleton" style="height: 110px;"></div>
          } @else {
            <div class="res-stack">
              @for (res of resources(); track res.id) {
                <article class="card res-item">
                  <div class="res-item__head">
                    <div class="res-item__title-wrap">
                      <strong>{{ res.title }}</strong>
                      <span
                        class="badge"
                        [class]="res.status === 'published' ? 'badge--success' : 'badge--warning'"
                      >
                        {{ res.status }}
                      </span>
                      @if (res.document_category) {
                        <span class="badge badge--cream">{{ res.document_category }}</span>
                      }
                    </div>
                    <div class="res-item__meta">
                      {{ getLessonTitle(res.lesson_id) }} · {{ res.original_filename }}
                    </div>
                  </div>

                  <div class="res-item__actions">
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      (click)="previewResource(res)"
                    >
                      <svg lucideExternalLink [size]="15" ></svg>
                      Preview
                    </button>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      (click)="editResource(res)"
                    >
                      <svg lucideSquarePen [size]="15" ></svg>
                      Edit
                    </button>
                    <label class="btn btn--ghost btn--sm" style="cursor: pointer;">
                      <svg lucideRefreshCw [size]="15" ></svg>
                      Replace File
                      <input
                        type="file"
                        [accept]="acceptAttr()"
                        (change)="replaceFile(res, $event)"
                        hidden
                      />
                    </label>
                    <button
                      type="button"
                      class="btn btn--danger btn--sm"
                      (click)="deleteResource(res)"
                    >
                      <svg lucideTrash2 [size]="15" ></svg>
                      Delete
                    </button>
                  </div>
                </article>
              } @empty {
                <div class="card card--cream">
                  <p style="color: var(--color-muted); font-size: 0.9rem;">
                    No {{ typeLabel().toLowerCase() }} resources uploaded yet.
                  </p>
                </div>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .admin-media {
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

    .media-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-5);

      @media (min-width: 960px) {
        grid-template-columns: 1.05fr 1fr;
        align-items: start;
      }
    }

    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-3);

      @media (min-width: 560px) {
        grid-template-columns: 1fr 1fr;
      }
    }

    .dropzone {
      border: 2px dashed var(--color-beige);
      border-radius: var(--radius-lg);
      background: var(--color-ivory);
      padding: var(--space-6) var(--space-4);
      text-align: center;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: var(--color-forest);
      transition: border-color var(--transition-fast), background-color var(--transition-fast);

      &:hover,
      &.dragging {
        border-color: var(--color-sage);
        background: var(--color-sage-tint);
      }
    }

    .dropzone__title,
    .dropzone__file {
      font-weight: 600;
      font-size: 0.925rem;
    }

    .dropzone__hint {
      font-size: 0.8rem;
      color: var(--color-muted);
    }

    .res-stack {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .res-item {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    .res-item__title-wrap {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }

    .res-item__meta {
      font-size: 0.8rem;
      color: var(--color-muted);
      margin-top: 4px;
    }

    .res-item__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      border-top: 1px solid var(--color-beige-subtle);
      padding-top: var(--space-2);
    }
  `,
})
export class AdminMediaComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly resourceType = signal<ResourceType>('AUDIO');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly uploadProgress = signal(0);
  readonly isDragging = signal(false);
  readonly editingId = signal<string | null>(null);

  readonly lessons = signal<Lesson[]>([]);
  readonly phases = signal<LessonPhase[]>([]);
  readonly objectives = signal<LearningObjective[]>([]);
  readonly resources = signal<LearningResource[]>([]);
  readonly selectedFile = signal<File | null>(null);
  readonly captionsFile = signal<File | null>(null);

  form: {
    title: string;
    lesson_id: string;
    phase_id: string;
    objective_id: string;
    description: string;
    instructions: string;
    document_category: string;
    transcript: string;
    attribution: string;
    display_order: number;
    status: PublishStatus;
  } = {
    title: '',
    lesson_id: '',
    phase_id: '',
    objective_id: '',
    description: '',
    instructions: '',
    document_category: 'Learner Notes',
    transcript: '',
    attribution: '',
    display_order: 1,
    status: 'published',
  };

  readonly typeLabel = computed(() => {
    switch (this.resourceType()) {
      case 'AUDIO':
        return 'Audio';
      case 'VIDEO':
        return 'Video';
      default:
        return 'Written';
    }
  });

  readonly pageTitle = computed(() => `${this.typeLabel()} Learning Materials`);

  readonly pageSubtitle = computed(() => {
    switch (this.resourceType()) {
      case 'AUDIO':
        return 'Upload original audio files (MP3, WAV, M4A) with optional transcripts and associate them with a lesson and 5E phase.';
      case 'VIDEO':
        return 'Upload original instructional videos (MP4, WebM) with optional WebVTT captions.';
      default:
        return 'Upload written learning files (PDF, DOC, DOCX) such as Learner Notes, Worksheets, or Rubrics.';
    }
  });

  readonly acceptAttr = computed(() => {
    switch (this.resourceType()) {
      case 'AUDIO':
        return 'audio/mpeg,audio/wav,audio/mp4,audio/x-m4a,.mp3,.wav,.m4a';
      case 'VIDEO':
        return 'video/mp4,video/webm,.mp4,.webm';
      default:
        return '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }
  });

  readonly acceptedHint = computed(() => {
    switch (this.resourceType()) {
      case 'AUDIO':
        return 'MP3, WAV, or M4A';
      case 'VIDEO':
        return 'MP4 or WebM';
      default:
        return 'PDF, DOC, or DOCX';
    }
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe(async (params) => {
      const t = (params.get('type') ?? 'audio').toUpperCase();
      const mapped: ResourceType =
        t === 'VIDEO' ? 'VIDEO' : t === 'DOCUMENT' ? 'DOCUMENT' : 'AUDIO';
      this.resourceType.set(mapped);
      this.resetForm();
      await this.loadData();
    });
  }

  async loadData(): Promise<void> {
    this.loading.set(true);
    try {
      const [lessons, resources] = await Promise.all([
        this.lms.getLessons(false),
        this.lms.getResources({ resourceType: this.resourceType() }),
      ]);
      this.lessons.set(lessons);
      this.resources.set(resources);

      if (lessons.length > 0 && !this.form.lesson_id) {
        this.form.lesson_id = lessons[0].id;
        await this.onLessonChange(lessons[0].id);
      }
    } finally {
      this.loading.set(false);
    }
  }

  async onLessonChange(lessonId: string): Promise<void> {
    if (!lessonId) {
      this.phases.set([]);
      this.objectives.set([]);
      return;
    }
    const [phases, objs] = await Promise.all([
      this.lms.getPhases(lessonId),
      this.lms.getObjectives(lessonId),
    ]);
    this.phases.set(phases);
    this.objectives.set(objs);
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(true);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.handlePickedFile(file);
  }

  onFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.handlePickedFile(file);
  }

  onCaptionsSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.captionsFile.set(input.files?.[0] ?? null);
  }

  private handlePickedFile(file: File): void {
    const err = this.lms.validateMediaFile(file, this.resourceType());
    if (err) {
      this.toast.error(err);
      return;
    }
    this.selectedFile.set(file);
  }

  async submit(): Promise<void> {
    if (!this.form.title.trim() || !this.form.lesson_id) {
      this.toast.error('Resource title and lesson selection are required.');
      return;
    }

    this.saving.set(true);
    this.uploadProgress.set(0);

    try {
      if (this.editingId()) {
        const updated = await this.lms.updateResourceMetadata(this.editingId()!, {
          title: this.form.title.trim(),
          lesson_id: this.form.lesson_id,
          phase_id: this.form.phase_id || null,
          objective_id: this.form.objective_id || null,
          description: this.form.description,
          instructions: this.form.instructions,
          document_category:
            this.resourceType() === 'DOCUMENT' ? this.form.document_category : null,
          transcript: this.resourceType() === 'AUDIO' ? this.form.transcript : null,
          attribution: this.form.attribution || null,
          display_order: this.form.display_order,
          status: this.form.status,
        });
        this.resources.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
        this.toast.success('Resource metadata updated!');
        this.resetForm();
      } else {
        const file = this.selectedFile();
        if (!file) {
          this.toast.error('Please select a file to upload.');
          this.saving.set(false);
          return;
        }
        const created = await this.lms.uploadAndCreateResource({
          file,
          captionsFile: this.captionsFile(),
          lesson_id: this.form.lesson_id,
          phase_id: this.form.phase_id || null,
          objective_id: this.form.objective_id || null,
          title: this.form.title.trim(),
          description: this.form.description,
          instructions: this.form.instructions,
          resource_type: this.resourceType(),
          document_category:
            this.resourceType() === 'DOCUMENT' ? this.form.document_category : null,
          transcript: this.resourceType() === 'AUDIO' ? this.form.transcript : null,
          attribution: this.form.attribution || null,
          display_order: this.form.display_order,
          status: this.form.status,
          onProgress: (pct) => this.uploadProgress.set(pct),
        });
        this.resources.update((list) => [created, ...list]);
        this.toast.success('Resource uploaded and saved!');
        this.resetForm();
      }
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      this.saving.set(false);
      this.uploadProgress.set(0);
    }
  }

  async editResource(res: LearningResource): Promise<void> {
    this.editingId.set(res.id);
    this.form = {
      title: res.title,
      lesson_id: res.lesson_id,
      phase_id: res.phase_id ?? '',
      objective_id: res.objective_id ?? '',
      description: res.description,
      instructions: res.instructions,
      document_category: res.document_category ?? 'Learner Notes',
      transcript: res.transcript ?? '',
      attribution: res.attribution ?? '',
      display_order: res.display_order,
      status: res.status,
    };
    await this.onLessonChange(res.lesson_id);
  }

  async replaceFile(res: LearningResource, e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const updated = await this.lms.replaceResourceFile(res, file);
      this.resources.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
      this.toast.success('File replaced successfully!');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'File replacement failed');
    }
  }

  async previewResource(res: LearningResource): Promise<void> {
    try {
      const url = await this.lms.getSignedUrl(res.storage_path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to preview resource');
    }
  }

  async deleteResource(res: LearningResource): Promise<void> {
    if (!confirm(`Delete "${res.title}" permanently?`)) return;
    try {
      await this.lms.deleteResource(res);
      this.resources.update((list) => list.filter((r) => r.id !== res.id));
      this.toast.success('Resource deleted.');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  resetForm(): void {
    this.editingId.set(null);
    this.selectedFile.set(null);
    this.captionsFile.set(null);
    this.form = {
      title: '',
      lesson_id: this.lessons()[0]?.id ?? '',
      phase_id: '',
      objective_id: '',
      description: '',
      instructions: '',
      document_category: 'Learner Notes',
      transcript: '',
      attribution: '',
      display_order: 1,
      status: 'published',
    };
  }

  getLessonTitle(lessonId: string): string {
    return this.lessons().find((l) => l.id === lessonId)?.title ?? 'Lesson';
  }
}
