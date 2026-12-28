import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink],
  template: `
    @if (auth.currentUser(); as user) {
      @if (user.role === 'OWNER') {
        <!-- OWNER SHELL (matches Prototype Screen 4) -->
        <div class="flex min-h-screen flex-col bg-canvas lg:flex-row">
          <aside class="flex w-full shrink-0 flex-col justify-between bg-sidebar p-4 text-sidebar-ink lg:w-60">
            <div>
              <div class="flex items-center justify-between gap-3 border-b border-white/15 px-1 pb-4 lg:block">
                <div class="flex items-center gap-2.5">
                  <div
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brass-highlight font-display text-sm font-extrabold text-ink"
                    aria-hidden="true"
                  >
                    GS
                  </div>
                  <div class="min-w-0">
                    <p class="truncate font-display text-sm font-bold text-white">GuntingSini</p>
                    <p class="truncate text-xs text-sidebar-muted">Owner Console</p>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="onLogout()"
                  class="min-h-9 cursor-pointer rounded-control border border-white/25 px-3 text-xs font-semibold text-sidebar-ink hover:bg-white/10 lg:hidden"
                >
                  Sign out
                </button>
              </div>

              <nav aria-label="Owner navigation" class="mt-3 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                <a
                  routerLink="/dashboard"
                  aria-current="page"
                  class="flex min-h-10 shrink-0 items-center gap-2.5 rounded-control bg-brass-highlight/20 px-3 text-xs font-semibold whitespace-nowrap text-brass-highlight"
                >
                  Overview
                </a>
                <a
                  routerLink="/owner/services"
                  class="flex min-h-10 shrink-0 items-center gap-2.5 rounded-control px-3 text-xs font-semibold whitespace-nowrap text-sidebar-ink transition hover:bg-white/10"
                >
                  Services Catalog
                </a>
                <a
                  routerLink="/"
                  class="flex min-h-10 shrink-0 items-center gap-2.5 rounded-control px-3 text-xs font-semibold whitespace-nowrap text-sidebar-muted transition hover:bg-white/10 hover:text-sidebar-ink"
                >
                  View Public Shop →
                </a>
              </nav>
            </div>

            <div class="hidden space-y-3 lg:block">
              <div class="rounded-control border border-white/15 bg-white/5 p-3 text-xs">
                <p class="font-semibold text-white">Session Active</p>
                <p class="mt-1 truncate text-sidebar-muted">{{ user.email }}</p>
              </div>
              <button
                type="button"
                (click)="onLogout()"
                class="min-h-10 w-full cursor-pointer rounded-control border border-white/25 px-3 text-left text-xs font-semibold text-sidebar-ink hover:bg-white/10"
              >
                Sign out
              </button>
            </div>
          </aside>

          <main class="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            <div class="mx-auto max-w-5xl space-y-5">
              <header class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2.5 py-0.5 font-mono text-xs font-bold text-success-ink">
                    <span aria-hidden="true">●</span> {{ user.role }}
                  </span>
                  <h1 class="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                    Welcome, {{ user.fullName }}
                  </h1>
                  <p class="mt-1 text-xs text-ink-secondary sm:text-sm">
                    JWT verified by <code class="font-mono text-brass-ink">/api/v1/auth/me</code>:
                    <strong>{{ verified() ? 'Yes' : 'Checking...' }}</strong>
                  </p>
                </div>

                <a
                  routerLink="/owner/services"
                  class="inline-flex min-h-11 items-center rounded-control bg-pine px-4 text-sm font-bold text-pine-ink transition hover:bg-pine-hover"
                >
                  Manage Services →
                </a>
              </header>

              <!-- Honest Phase Roadmap Cards (no fake KPI numbers) -->
              <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <article class="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
                  <span class="rounded-pill bg-success-bg px-2.5 py-0.5 font-mono text-xs font-bold text-success-ink">
                    LIVE
                  </span>
                  <h2 class="mt-3 font-display text-lg font-bold text-ink">Services Catalog</h2>
                  <p class="mt-1 text-xs text-ink-secondary">
                    Add, edit, price, and soft-deactivate your barbershop services in RM.
                  </p>
                  <a
                    routerLink="/owner/services"
                    class="mt-4 inline-block text-xs font-bold text-pine underline-offset-4 hover:underline"
                  >
                    Open Services →
                  </a>
                </article>

                <article class="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
                  <span class="rounded-pill bg-brass-soft px-2.5 py-0.5 font-mono text-xs font-bold text-brass-ink">
                    PHASE 4
                  </span>
                  <h2 class="mt-3 font-display text-lg font-bold text-ink">Bookings &amp; Queue</h2>
                  <p class="mt-1 text-xs text-ink-secondary">
                    Dynamic time slots, walk-in queue tickets, and automated email reminders.
                  </p>
                </article>

                <article class="rounded-card border border-border-subtle bg-surface p-5 shadow-card sm:col-span-2 lg:col-span-1">
                  <span class="rounded-pill bg-brass-soft px-2.5 py-0.5 font-mono text-xs font-bold text-brass-ink">
                    PHASE 5
                  </span>
                  <h2 class="mt-3 font-display text-lg font-bold text-ink">Sales &amp; Commissions</h2>
                  <p class="mt-1 text-xs text-ink-secondary">
                    Cash/DuitNow QR checkout snapshots, attendance, payouts, and analytics charts.
                  </p>
                </article>
              </section>
            </div>
          </main>
        </div>
      } @else {
        <!-- BARBER MOBILE-FIRST SHELL (matches Prototype Screen 3) -->
        <main class="min-h-screen bg-canvas px-4 py-6 sm:py-10">
          <div class="mx-auto max-w-2xl space-y-4">
            <header class="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-subtle bg-surface p-4 shadow-card sm:p-5">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pine font-display text-sm font-bold text-brass-highlight"
                  aria-hidden="true"
                >
                  {{ user.fullName.slice(0, 2).toUpperCase() }}
                </div>
                <div>
                  <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2 py-0.5 font-mono text-xs font-bold text-success-ink">
                    <span aria-hidden="true">●</span> {{ user.role }}
                  </span>
                  <h1 class="mt-0.5 font-display text-lg font-bold text-ink">{{ user.fullName }}</h1>
                  <p class="text-xs text-ink-secondary">{{ user.email }}</p>
                </div>
              </div>

              <button
                type="button"
                (click)="onLogout()"
                class="min-h-11 cursor-pointer rounded-control border border-border-control bg-surface px-4 text-xs font-semibold text-ink hover:bg-surface-muted"
              >
                Sign out
              </button>
            </header>

            <section class="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
              <p class="text-sm text-ink-secondary">
                Token verified by <code class="font-mono text-brass-ink">/api/v1/auth/me</code>:
                <strong>{{ verified() ? 'Yes' : 'Checking...' }}</strong>
              </p>
              <p class="mt-3 text-sm text-ink-secondary">
                Your daily chair feed, walk-in queue controls, clock-in toggle, and personal commission tracker arrive in <strong>Phases 4 &amp; 5</strong>.
              </p>
              <a
                routerLink="/"
                class="mt-4 inline-flex min-h-11 items-center rounded-control border border-pine px-4 text-xs font-bold text-ink hover:bg-surface-muted"
              >
                View Public Shop →
              </a>
            </section>
          </div>
        </main>
      }
    }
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