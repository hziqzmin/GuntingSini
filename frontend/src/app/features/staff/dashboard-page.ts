import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-canvas px-4 py-10">
      <div class="mx-auto max-w-2xl rounded-card border border-border-subtle bg-surface p-8 shadow-card">
        @if (auth.currentUser(); as user) {
          <div class="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5">
            <div>
              <span class="inline-block rounded-pill bg-success-bg px-3 py-1 font-mono text-xs font-bold text-success-ink">
                {{ user.role }}
              </span>
              <h1 class="mt-2 font-display text-2xl font-bold text-ink">{{ user.fullName }}</h1>
              <p class="text-sm text-ink-secondary">{{ user.email }}</p>
            </div>
            <button
              (click)="onLogout()"
              class="cursor-pointer rounded-control border border-border-control px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Sign out
            </button>
          </div>

          <p class="mt-5 text-sm text-ink-secondary">
            Token verified by backend <code class="font-mono text-brass-ink">/api/v1/auth/me</code>:
            <strong>{{ verified() ? 'Yes' : 'Checking...' }}</strong>
          </p>
          @if (user.role === 'OWNER') {
            <a
              routerLink="/owner/services"
              class="mt-5 inline-block rounded-control bg-pine px-4 py-2.5 text-sm font-semibold text-pine-ink transition hover:bg-pine-hover"
            >
              Manage Services
            </a>
          }
        }
      </div>
    </main>
  `,
})
export class DashboardPage implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly verified = signal(false);

  ngOnInit(): void {
    this.auth.fetchMe().subscribe({
      next: () => this.verified.set(true),
      error: () => this.onLogout(),
    });
  }

  onLogout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}