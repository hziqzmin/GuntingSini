import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
    selector: 'app-login-page',
    imports: [FormsModule, RouterLink],
    template: `
    <main class="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div class="w-full max-w-md rounded-card border border-border-subtle bg-surface p-8 shadow-card">
        <div class="mb-8 text-center">
          <p class="font-mono text-xs font-bold tracking-widest text-brass-ink uppercase">
            GuntingSini Staff
          </p>
          <h1 class="mt-2 font-display text-3xl font-bold text-ink">Welcome back</h1>
          <p class="mt-1 text-sm text-ink-secondary">Sign in to manage bookings, queue &amp; cuts</p>
        </div>

        @if (error()) {
          <div class="mb-5 rounded-control border border-danger-ink/20 bg-danger-bg px-4 py-3 text-sm font-medium text-danger-ink">
            {{ error() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label for="email" class="mb-1.5 block text-sm font-medium text-ink">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              [(ngModel)]="email"
              placeholder="owner@guntingsini.my"
              class="w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-ink placeholder:text-ink-muted"
            />
          </div>

          <div>
            <label for="password" class="mb-1.5 block text-sm font-medium text-ink">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              [(ngModel)]="password"
              placeholder="••••••••"
              class="w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-ink placeholder:text-ink-muted"
            />
          </div>

          <button
            type="submit"
            [disabled]="submitting()"
            class="w-full cursor-pointer rounded-control bg-pine px-4 py-3 font-semibold text-pine-ink transition hover:bg-pine-hover disabled:opacity-60"
          >
            {{ submitting() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-ink-muted">
          <a routerLink="/" class="font-medium text-pine underline-offset-4 hover:underline">
            Back to Kedai Gunting Ali
          </a>
        </p>
      </div>
    </main>
  `,
})
export class LoginPage {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    email = '';
    password = '';
    protected readonly submitting = signal(false);
    protected readonly error = signal<string | null>(null);

    onSubmit(): void {
        this.error.set(null);
        this.submitting.set(true);

        this.auth.login(this.email, this.password).subscribe({
            next: () => {
                this.submitting.set(false);
                this.router.navigateByUrl('/dashboard');
            },
            error: () => {
                this.submitting.set(false);
                this.error.set('Invalid email or password.');
            },
        });
    }
}