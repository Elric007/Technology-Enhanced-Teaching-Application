import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { LmsService } from '../../../core/services/lms.service';
import { SupabaseService } from '../../../core/services/supabase.service';
import { Profile } from '../../../shared/interfaces/models';

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="admin-settings">
      <header class="page-head">
        <h1 class="editorial-heading">Settings &amp; User Access</h1>
        <p class="page-subtitle">
          Review registered accounts, role separation, and Supabase backend status.
        </p>
      </header>

      <section class="card card--cream">
        <h2 class="editorial-heading" style="font-size: 1.15rem; margin-bottom: var(--space-2);">
          Role &amp; Account Provisioning
        </h2>
        <p style="font-size: 0.9rem; color: var(--color-charcoal); line-height: 1.6;">
          For security, new registrations always receive the <strong>student</strong> role, and
          learners cannot promote themselves. To promote a team member to <strong>admin</strong> or
          assign a restricted <strong>lecturer</strong> demo role, run the SQL update documented in
          <code>supabase/README.md</code> from your Supabase SQL Editor.
        </p>
      </section>

      <section>
        <h2 class="editorial-heading" style="font-size: 1.2rem; margin-bottom: var(--space-3);">
          Registered Accounts ({{ profiles().length }})
        </h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              @for (p of profiles(); track p.id) {
                <tr>
                  <td>{{ p.full_name || '—' }}</td>
                  <td>{{ p.email }}</td>
                  <td>
                    <span
                      class="badge"
                      [class]="p.role === 'admin' ? 'badge--forest' : 'badge--sage'"
                    >
                      {{ p.role }}
                    </span>
                  </td>
                  <td>{{ p.created_at | date: 'mediumDate' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: `
    .admin-settings {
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
  `,
})
export class AdminSettingsComponent implements OnInit {
  private readonly lms = inject(LmsService);
  readonly supabase = inject(SupabaseService);
  readonly profiles = signal<Profile[]>([]);

  async ngOnInit(): Promise<void> {
    this.profiles.set(await this.lms.getAllProfiles());
  }
}
