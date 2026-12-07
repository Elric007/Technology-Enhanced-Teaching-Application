import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import { DiscussionPost, DiscussionTopic, Lesson } from '../../../shared/interfaces/models';
import { LucidePlus, LucidePin, LucideLock, LucideTrash2 } from "@lucide/angular";

@Component({
  selector: 'app-admin-discussions',
  standalone: true,
  imports: [FormsModule, DatePipe, LucidePlus, LucidePin, LucideLock, LucideTrash2],
  template: `
    <div class="admin-disc">
      <header class="page-head">
        <h1 class="editorial-heading">Discussion Moderation</h1>
        <p class="page-subtitle">
          Create discussion prompts, pin or lock threads, and moderate learner posts.
        </p>
      </header>

      <div class="disc-grid">
        <!-- Create Topic Form -->
        <section class="card">
          <h2 class="editorial-heading" style="font-size: 1.15rem; margin-bottom: var(--space-3);">
            Create Discussion Topic
          </h2>
          <form (ngSubmit)="createTopic()">
            <div class="form-group">
              <label class="form-label" for="tTitle">Topic Title <span class="required">*</span></label>
              <input
                id="tTitle"
                name="tTitle"
                type="text"
                class="form-control"
                [(ngModel)]="newTitle"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="tLesson">Associated Lesson</label>
              <select id="tLesson" name="tLesson" class="form-control" [(ngModel)]="newLessonId">
                <option value="">General Portal Discussion</option>
                @for (l of lessons(); track l.id) {
                  <option [value]="l.id">{{ l.title }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="tDesc">Prompt / Description</label>
              <textarea
                id="tDesc"
                name="tDesc"
                class="form-control"
                rows="3"
                [(ngModel)]="newDesc"
              ></textarea>
            </div>

            <button type="submit" class="btn btn--primary btn--sm" [disabled]="creating()">
              <svg lucidePlus [size]="15" ></svg>
              {{ creating() ? 'Creating...' : 'Create Topic' }}
            </button>
          </form>
        </section>

        <!-- Topics & Posts Moderation -->
        <section class="topics-col">
          @for (t of topics(); track t.id) {
            <article class="card topic-card">
              <div class="topic-card__head">
                <div>
                  <strong>{{ t.title }}</strong>
                  <p style="font-size: 0.85rem; color: var(--color-muted); margin-top: 2px;">
                    {{ t.description }}
                  </p>
                </div>
                <div style="display: flex; gap: 4px; flex-wrap: wrap;">
                  <button
                    type="button"
                    class="btn btn--sm"
                    [class]="t.is_pinned ? 'btn--sage' : 'btn--secondary'"
                    (click)="togglePin(t)"
                  >
                    <svg lucidePin [size]="14" ></svg>
                    {{ t.is_pinned ? 'Pinned' : 'Pin' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn--sm"
                    [class]="t.is_locked ? 'btn--terracotta' : 'btn--secondary'"
                    (click)="toggleLock(t)"
                  >
                    <svg lucideLock [size]="14" ></svg>
                    {{ t.is_locked ? 'Locked' : 'Lock' }}
                  </button>
                  <button type="button" class="btn btn--ghost btn--sm" (click)="loadPosts(t)">
                    View Posts
                  </button>
                  <button type="button" class="btn btn--danger btn--sm" (click)="deleteTopic(t.id)">
                    <svg lucideTrash2 [size]="14" ></svg>
                  </button>
                </div>
              </div>

              @if (activeTopicId() === t.id) {
                <div class="mod-posts">
                  @for (p of activePosts(); track p.id) {
                    <div class="mod-post">
                      <div>
                        <strong>{{ p.profiles?.full_name || 'User' }}</strong>
                        <span style="font-size: 0.78rem; color: var(--color-muted); margin-left: 6px;">
                          {{ p.created_at | date: 'short' }}
                        </span>
                        <p style="font-size: 0.88rem; margin-top: 2px;">{{ p.content }}</p>
                      </div>
                      <button
                        type="button"
                        class="btn btn--ghost btn--sm"
                        (click)="deletePost(p.id)"
                        aria-label="Remove post"
                      >
                        <svg lucideTrash2 [size]="14" ></svg>
                      </button>
                    </div>
                  } @empty {
                    <p style="font-size: 0.85rem; color: var(--color-muted);">No posts in this topic.</p>
                  }
                </div>
              }
            </article>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    .admin-disc {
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

    .disc-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-5);

      @media (min-width: 900px) {
        grid-template-columns: 360px 1fr;
        align-items: start;
      }
    }

    .topics-col {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .topic-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .topic-card__head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--space-3);
    }

    .mod-posts {
      border-top: 1px solid var(--color-beige-subtle);
      padding-top: var(--space-3);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .mod-post {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
      background: var(--color-ivory);
      border-radius: var(--radius-sm);
    }
  `,
})
export class AdminDiscussionsComponent implements OnInit {
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly lessons = signal<Lesson[]>([]);
  readonly topics = signal<DiscussionTopic[]>([]);
  readonly activeTopicId = signal<string | null>(null);
  readonly activePosts = signal<DiscussionPost[]>([]);
  readonly creating = signal(false);

  newTitle = '';
  newLessonId = '';
  newDesc = '';

  async ngOnInit(): Promise<void> {
    const [lessons, topics] = await Promise.all([
      this.lms.getLessons(false),
      this.lms.getDiscussionTopics(),
    ]);
    this.lessons.set(lessons);
    this.topics.set(topics);
  }

  async createTopic(): Promise<void> {
    if (!this.newTitle.trim()) return;
    this.creating.set(true);
    try {
      const created = await this.lms.createDiscussionTopic({
        title: this.newTitle.trim(),
        lesson_id: this.newLessonId || null,
        description: this.newDesc.trim(),
      });
      this.topics.update((list) => [created, ...list]);
      this.newTitle = '';
      this.newDesc = '';
      this.toast.success('Discussion topic created!');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to create topic');
    } finally {
      this.creating.set(false);
    }
  }

  async togglePin(t: DiscussionTopic): Promise<void> {
    await this.lms.updateDiscussionTopic(t.id, { is_pinned: !t.is_pinned });
    this.topics.update((list) =>
      list.map((item) => (item.id === t.id ? { ...item, is_pinned: !t.is_pinned } : item))
    );
  }

  async toggleLock(t: DiscussionTopic): Promise<void> {
    await this.lms.updateDiscussionTopic(t.id, { is_locked: !t.is_locked });
    this.topics.update((list) =>
      list.map((item) => (item.id === t.id ? { ...item, is_locked: !t.is_locked } : item))
    );
  }

  async deleteTopic(id: string): Promise<void> {
    if (!confirm('Delete this discussion topic and all its posts?')) return;
    await this.lms.deleteDiscussionTopic(id);
    this.topics.update((list) => list.filter((t) => t.id !== id));
    this.toast.success('Topic deleted.');
  }

  async loadPosts(t: DiscussionTopic): Promise<void> {
    this.activeTopicId.set(t.id);
    this.activePosts.set(await this.lms.getDiscussionPosts(t.id));
  }

  async deletePost(postId: string): Promise<void> {
    await this.lms.deleteDiscussionPost(postId);
    this.activePosts.update((list) => list.filter((p) => p.id !== postId));
    this.toast.success('Post removed.');
  }
}
