import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShopPublicResponse, ShopService } from './shop.service';

@Component({
    selector: 'app-public-shop-page',
    imports: [DecimalPipe, RouterLink],
    template: `
    <main class="min-h-screen bg-canvas text-ink">
      @if (loading()) {
        <div class="mx-auto max-w-4xl px-4 py-16 text-center text-ink-secondary">
          Loading barbershop...
        </div>
      } @else if (error()) {
        <div class="mx-auto max-w-4xl px-4 py-10">
          <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-4 text-sm font-medium text-danger-ink">
            {{ error() }}
          </div>
        </div>
      } @else if (shop(); as s) {
        <!-- Shop Hero Header -->
        <header class="bg-pine text-pine-ink">
          <div class="mx-auto max-w-4xl px-4 py-10">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p class="font-mono text-xs font-bold tracking-widest text-brass-highlight uppercase">
                  GuntingSini
                </p>
                <h1 class="mt-2 font-display text-3xl font-bold sm:text-4xl">{{ s.name }}</h1>
                <p class="mt-2 text-sm text-sidebar-muted">{{ s.address }}</p>
                <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-sidebar-ink">
                  <span>Open {{ s.openingTime.slice(0, 5) }} – {{ s.closingTime.slice(0, 5) }}</span>
                  <span>{{ s.phone }}</span>
                </div>
              </div>

              <a
                routerLink="/login"
                class="rounded-control border border-white/25 px-4 py-2 text-sm font-semibold text-pine-ink transition hover:bg-white/10"
              >
                Staff Login
              </a>
            </div>
          </div>
        </header>

        <!-- Service Catalog -->
        <section class="mx-auto max-w-4xl px-4 py-10">
          <div class="mb-6 flex items-baseline justify-between">
            <h2 class="font-display text-2xl font-bold text-ink">Services</h2>
            <span class="font-mono text-xs text-ink-muted">{{ s.services.length }} available</span>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            @for (service of s.services; track service.serviceId) {
              <article class="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <span class="inline-block rounded-pill bg-brass-soft px-2.5 py-0.5 font-mono text-xs font-bold text-brass-ink">
                      {{ service.category }}
                    </span>
                    <h3 class="mt-2 font-display text-lg font-bold text-ink">{{ service.name }}</h3>
                  </div>
                  <p class="shrink-0 font-mono text-base font-bold text-brass-ink tabular-nums">
                    RM {{ service.price | number: '1.2-2' }}
                  </p>
                </div>

                @if (service.description) {
                  <p class="mt-2 text-sm text-ink-secondary">{{ service.description }}</p>
                }

                <p class="mt-4 font-mono text-xs text-ink-muted">
                  {{ service.durationMinutes }} mins
                </p>
              </article>
            }
          </div>
        </section>
      }
    </main>
  `,
})
export class PublicShopPage implements OnInit {
    private readonly shopService = inject(ShopService);

    protected readonly shop = signal<ShopPublicResponse | null>(null);
    protected readonly loading = signal(true);
    protected readonly error = signal<string | null>(null);

    ngOnInit(): void {
        this.shopService.getShopBySlug('kedai-gunting-ali').subscribe({
            next: (data) => {
                this.shop.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.error.set('Could not load barbershop details. Is the backend running?');
                this.loading.set(false);
            },
        });
    }
}