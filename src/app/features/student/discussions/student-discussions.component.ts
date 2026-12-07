import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/auth/auth.service';
import { LmsService } from '../../../core/services/lms.service';
import { ToastService } from '../../../core/services/toast.service';
import { DiscussionPost, DiscussionTopic } from '../../../shared/interfaces/models';
import { LucidePin, LucideLock, LucideSend, LucideReply, LucideTrash2 } from "@lucide/angular";

@Component({
  selector: 'app-student-discussions',
  standalone: true,
  imports: [FormsModule, DatePipe, LucidePin, LucideLock, LucideSend, LucideReply, LucideTrash2],
  template: `
    <div class="discussions-page">
      <header class="page-head">
        <h1 class="editorial-heading">Learning Discussions</h1>
        <p class="page-subtitle">
          Share reflections, ask questions, and engage with your peers and instructor.
        </p>
      </header>

      @if (loading()) {
        <div class="skeleton" style="height: 120px;"></div>
      } @else if (topics().length === 0) {
        <div class="card card--cream">
          <p>No discussion topics have been posted yet.</p>
        </div>
      } @else {
        <div class="discussion-layout">
          <!-- Topic List -->
          <aside class="topic-list">
            @for (topic of topics(); track topic.id) {
              <button
                type="button"
                class="card topic-item"
                [class.active]="selectedTopic()?.id === topic.id"
                (click)="selectTopic(topic)"
              >
                <div class="topic-item__badges">
                  @if (topic.is_pinned) {
                    <span class="badge badge--sage">
                      <svg lucidePin [size]="12" ></svg> Pinned
                    </span>
                  }
                  @if (topic.is_locked) {
                    <span class="badge badge--cream">
                      <svg lucideLock [size]="12" ></svg> Locked
                    </span>
                  }
                </div>
                <div class="topic-item__title">{{ topic.title }}</div>
                @if (topic.lessons?.title) {
                  <div class="topic-item__lesson">{{ topic.lessons?.title }}</div>
                }
              </button>
            }
          </aside>

          <!-- Active Topic Thread -->
          @if (selectedTopic()) {
            <section class="card thread-panel">
              <header class="thread-header">
                <h2 class="editorial-heading" style="font-size: 1.3rem;">
                  {{ selectedTopic()!.title }}
                </h2>
                <p class="thread-desc">{{ selectedTopic()!.description }}</p>
              </header>

              @if (loadingPosts()) {
                <div class="skeleton" style="height: 100px;"></div>
              } @else {
                <div class="post-list">
                  @for (post of topLevelPosts(); track post.id) {
                    <article class="post-card">
                      <div class="post-card__head">
                        <div>
                          <span class="post-author">{{ post.profiles?.full_name || 'Learner' }}</span>
                          @if (post.profiles?.role === 'admin') {
                            <span class="badge badge--forest" style="margin-left: 6px;">Instructor</span>
                          }
                        </div>
                        <span class="post-time">{{ post.created_at | date: 'mediumDate' }}</span>
                      </div>

                      <p class="post-body">{{ post.content }}</p>

                      <div class="post-actions">
                        @if (!selectedTopic()!.is_locked) {
                          <button
                            type="button"
                            class="btn btn--ghost btn--sm"
                            (click)="replyToId.set(replyToId() === post.id ? null : post.id)"
                          >
                            <svg lucideReply [size]="14" ></svg>
                            Reply
                          </button>
                        }
                        @if (post.user_id === auth.user()?.id || auth.isAdmin()) {
                          <button
                            type="button"
                            class="btn btn--ghost btn--sm"
                            (click)="deletePost(post.id)"
                          >
                            <svg lucideTrash2 [size]="14" ></svg>
                            Delete
                          </button>
                        }
                      </div>

                      <!-- Nested Replies -->
                      @for (reply of getReplies(post.id); track reply.id) {
                        <div class="reply-card">
                          <div class="post-card__head">
                            <div>
                              <span class="post-author">
                                {{ reply.profiles?.full_name || 'Learner' }}
                              </span>
                              @if (reply.profiles?.role === 'admin') {
                                <span class="badge badge--forest" style="margin-left: 6px;">
                                  Instructor
                                </span>
                              }
                            </div>
                            <span class="post-time">{{ reply.created_at | date: 'mediumDate' }}</span>
                          </div>
                          <p class="post-body">{{ reply.content }}</p>
                        </div>
                      }

                      <!-- Inline Reply Form -->
                      @if (replyToId() === post.id) {
                        <div class="reply-form">
                          <textarea
                            class="form-control"
                            rows="2"
                            [(ngModel)]="replyText"
                            placeholder="Write a reply..."
                          ></textarea>
                          <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                            <button
                              type="button"
                              class="btn btn--secondary btn--sm"
                              (click)="replyToId.set(null)"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              class="btn btn--primary btn--sm"
                              [disabled]="posting() || !replyText.trim()"
                              (click)="submitPost(post.id)"
                            >
                              Post Reply
                            </button>
                          </div>
                        </div>
                      }
                    </article>
                  } @empty {
                    <p style="color: var(--color-muted); font-size: 0.9rem;">
                      No responses yet. Be the first to share your thoughts!
                    </p>
                  }
                </div>

                @if (!selectedTopic()!.is_locked) {
                  <form (ngSubmit)="submitPost(null)" class="new-post-form">
                    <label class="form-label" for="newPost">Add your response</label>
                    <textarea
                      id="newPost"
                      name="newPost"
                      class="form-control"
                      [(ngModel)]="newPostText"
                      placeholder="Write a thoughtful comment or question..."
                    ></textarea>
                    <button
                      type="submit"
                      class="btn btn--primary btn--sm"
                      [disabled]="posting() || !newPostText.trim()"
                      style="align-self: flex-end;"
                    >
                      <svg lucideSend [size]="15" ></svg>
                      {{ posting() ? 'Posting...' : 'Post Comment' }}
                    </button>
                  </form>
                } @else {
                  <div class="alert alert--info">
                    This discussion topic is locked by the instructor.
                  </div>
                }
              }
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .discussions-page {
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

    .discussion-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);

      @media (min-width: 820px) {
        grid-template-columns: 280px 1fr;
        align-items: start;
      }
    }

    .topic-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .topic-item {
      text-align: left;
      cursor: pointer;
      padding: var(--space-4);
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-family: var(--font-sans);

      &.active {
        border-color: var(--color-forest);
        background: var(--color-cream);
      }
    }

    .topic-item__badges {
      display: flex;
      gap: 4px;
    }

    .topic-item__title {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--color-charcoal);
    }

    .topic-item__lesson {
      font-size: 0.78rem;
      color: var(--color-muted);
    }

    .thread-panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .thread-desc {
      color: var(--color-muted);
      font-size: 0.925rem;
      margin-top: 4px;
    }

    .post-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      border-top: 1px solid var(--color-beige-subtle);
      padding-top: var(--space-4);
    }

    .post-card {
      padding: var(--space-4);
      background: var(--color-ivory);
      border: 1px solid var(--color-beige);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .post-card__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }

    .post-author {
      font-weight: 600;
      font-size: 0.9rem;
    }

    .post-time {
      font-size: 0.78rem;
      color: var(--color-muted);
    }

    .post-body {
      font-size: 0.925rem;
      white-space: pre-wrap;
    }

    .post-actions {
      display: flex;
      gap: var(--space-2);
    }

    .reply-card {
      margin-left: var(--space-4);
      padding: var(--space-3);
      background: var(--color-white);
      border-left: 3px solid var(--color-sage);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .reply-form,
    .new-post-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding-top: var(--space-2);
    }
  `,
})
export class StudentDiscussionsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly lms = inject(LmsService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly loadingPosts = signal(false);
  readonly posting = signal(false);
  readonly topics = signal<DiscussionTopic[]>([]);
  readonly selectedTopic = signal<DiscussionTopic | null>(null);
  readonly posts = signal<DiscussionPost[]>([]);
  readonly replyToId = signal<string | null>(null);

  newPostText = '';
  replyText = '';

  async ngOnInit(): Promise<void> {
    try {
      const list = await this.lms.getDiscussionTopics();
      this.topics.set(list);
      if (list.length > 0) {
        await this.selectTopic(list[0]);
      }
    } finally {
      this.loading.set(false);
    }
  }

  async selectTopic(topic: DiscussionTopic): Promise<void> {
    this.selectedTopic.set(topic);
    this.replyToId.set(null);
    this.loadingPosts.set(true);
    try {
      const list = await this.lms.getDiscussionPosts(topic.id);
      this.posts.set(list);
    } finally {
      this.loadingPosts.set(false);
    }
  }

  topLevelPosts(): DiscussionPost[] {
    return this.posts().filter((p) => !p.parent_post_id);
  }

  getReplies(parentId: string): DiscussionPost[] {
    return this.posts().filter((p) => p.parent_post_id === parentId);
  }

  async submitPost(parentPostId: string | null): Promise<void> {
    const topic = this.selectedTopic();
    const content = parentPostId ? this.replyText : this.newPostText;
    if (!topic || !content.trim()) return;

    this.posting.set(true);
    try {
      const created = await this.lms.createDiscussionPost(topic.id, content, parentPostId);
      this.posts.update((list) => [...list, created]);
      if (parentPostId) {
        this.replyText = '';
        this.replyToId.set(null);
      } else {
        this.newPostText = '';
      }
      this.toast.success('Comment posted!');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to post comment');
    } finally {
      this.posting.set(false);
    }
  }

  async deletePost(postId: string): Promise<void> {
    try {
      await this.lms.deleteDiscussionPost(postId);
      this.posts.update((list) => list.filter((p) => p.id !== postId && p.parent_post_id !== postId));
      this.toast.success('Comment removed.');
    } catch (err: unknown) {
      this.toast.error(err instanceof Error ? err.message : 'Unable to delete comment');
    }
  }
}
