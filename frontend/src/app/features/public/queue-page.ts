import { DecimalPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
    QueueSummaryResponse,
    QueueTicketResponse,
    ShopPublicResponse,
    ShopService,
} from './shop.service';

const ACTIVE_TICKET_KEY = 'gs_active_queue_ticket';

@Component({
    selector: 'app-queue-page',
    imports: [DecimalPipe, FormsModule, RouterLink],
    template: `
    <main class="min-h-screen bg-canvas px-4 py-6 text-ink sm:px-6 sm:py-8">
      <div class="mx-auto max-w-2xl space-y-6">
        <!-- Top Bar -->
        <div class="flex items-center justify-between gap-3">
          <a routerLink="/" class="inline-flex min-h-10 items-center text-sm font-semibold text-pine hover:underline">
            ← Back to Shop
          </a>
          <button
            type="button"
            (click)="refreshAll()"
            class="min-h-10 cursor-pointer rounded-control border border-border-subtle bg-surface px-3.5 text-xs font-bold text-ink transition hover:bg-surface-muted"
          >
            ↻ Refresh
          </button>
        </div>

        <!-- Live Queue Summary Card -->
        @if (summary(); as q) {
          <section class="rounded-card bg-pine p-5 text-pine-ink shadow-card">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p class="text-xs font-semibold tracking-wider text-sidebar-muted uppercase">
                  Live Walk-In Queue • {{ q.queueDate }}
                </p>
                <h1 class="mt-1 font-display text-2xl font-bold text-white">{{ q.shopName }}</h1>
              </div>
              <span class="rounded-pill bg-white/15 px-3 py-1 text-xs font-bold text-white">
                ● Live
              </span>
            </div>

            <div class="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div class="rounded-control bg-white/10 p-3">
                <p class="text-[11px] text-sidebar-muted">Now Serving</p>
                <p class="gs-money mt-1 text-lg font-extrabold text-brass-highlight">
                  {{ q.nowServing.length > 0 ? q.nowServing.join(', ') : '—' }}
                </p>
              </div>
              <div class="rounded-control bg-white/10 p-3">
                <p class="text-[11px] text-sidebar-muted">Waiting</p>
                <p class="gs-money mt-1 text-lg font-extrabold text-white">{{ q.waitingCount }}</p>
              </div>
              <div class="rounded-control bg-white/10 p-3">
                <p class="text-[11px] text-sidebar-muted">Est. Wait</p>
                <p class="gs-money mt-1 text-lg font-extrabold text-white">
                  {{ q.estimatedWaitMinutes === 0 ? 'Now' : '~' + q.estimatedWaitMinutes + 'm' }}
                </p>
              </div>
            </div>
          </section>
        }

        <!-- Active Customer Ticket (if customer has joined) -->
        @if (activeTicket(); as t) {
          <section class="overflow-hidden rounded-card border-2 border-pine bg-surface shadow-card">
            <div
              class="px-5 py-4"
              [class.bg-success-bg]="t.status === 'CALLED' || t.status === 'IN_PROGRESS'"
              [class.bg-brass-soft]="t.status === 'WAITING'"
              [class.bg-surface-muted]="t.status === 'COMPLETED' || t.status === 'SKIPPED' || t.status === 'CANCELLED'"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold tracking-wider text-ink-secondary uppercase">Your Queue Ticket</span>
                <span class="rounded-pill bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-ink">
                  {{ t.status }}
                </span>
              </div>
              <div class="mt-2 flex items-baseline justify-between gap-3">
                <p class="gs-money text-4xl font-extrabold text-pine">{{ t.ticketLabel }}</p>
                @if (t.status === 'WAITING') {
                  <p class="gs-money text-sm font-bold text-brass-ink">
                    {{ t.aheadCount === 0 ? 'You are next!' : t.aheadCount + ' ahead • ~' + t.estimatedWaitMinutes + ' mins' }}
                  </p>
                } @else if (t.status === 'CALLED') {
                  <p class="text-sm font-extrabold text-success-ink">You're being called! Head to the chair.</p>
                } @else if (t.status === 'IN_PROGRESS') {
                  <p class="text-sm font-bold text-success-ink">Now in the chair with {{ t.barberName }}.</p>
                } @else {
                  <p class="text-sm font-semibold text-ink-secondary">Ticket {{ t.status.toLowerCase() }}.</p>
                }
              </div>
            </div>

            <div class="space-y-3 p-5 text-sm">
              <div class="flex justify-between">
                <span class="text-ink-secondary">Name</span>
                <span class="font-bold">{{ t.guestName }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-ink-secondary">Barber</span>
                <span class="font-semibold">{{ t.barberName }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-ink-secondary">Services</span>
                <span class="text-right font-medium">{{ formatServiceNames(t) }}</span>
              </div>
              <div class="flex justify-between border-t border-border-subtle pt-3 font-extrabold">
                <span>Pay at Counter</span>
                <span class="gs-money text-brass-ink">RM {{ t.totalPrice | number: '1.2-2' }}</span>
              </div>

              <button
                type="button"
                (click)="clearSavedTicket()"
                class="mt-2 min-h-10 w-full cursor-pointer rounded-control border border-border-control bg-surface px-4 text-xs font-bold text-ink transition hover:bg-surface-muted"
              >
                Stop Queueing
              </button>
            </div>
          </section>
        } @else if (shop(); as s) {
          <!-- Join Walk-In Queue Form -->
          <section class="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
            <h2 class="font-display text-xl font-bold text-ink">Join Walk-In Queue</h2>
            <p class="mt-1 text-xs text-ink-secondary">
              Get a live queue number on your phone — no login needed.
            </p>

            @if (formError()) {
              <div class="mt-4 rounded-control border border-danger-ink/20 bg-danger-bg p-3 text-xs font-medium text-danger-ink">
                {{ formError() }}
              </div>
            }

            <form (ngSubmit)="submitJoin()" class="mt-4 space-y-4">
              <div>
                <label for="guestName" class="block text-sm font-semibold text-ink">
                  Your Name <span class="text-danger-ink">*</span>
                </label>
                <input
                  id="guestName"
                  name="guestName"
                  type="text"
                  required
                  maxlength="150"
                  [(ngModel)]="guestName"
                  placeholder="e.g. Faiz"
                  class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                />
              </div>

              <div>
                <label for="queuePhone" class="block text-sm font-semibold text-ink">
                  Mobile Number <span class="text-xs font-normal text-ink-muted">(optional)</span>
                </label>
                <input
                  id="queuePhone"
                  name="queuePhone"
                  type="tel"
                  maxlength="20"
                  [(ngModel)]="phoneNumber"
                  placeholder="e.g. 012-345 6789"
                  class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                />
              </div>

              <div>
                <label for="queueBarber" class="block text-sm font-semibold text-ink">
                  Preferred Barber
                </label>
                <select
                  id="queueBarber"
                  name="queueBarber"
                  [(ngModel)]="selectedBarberId"
                  class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                >
                  <option value="">Any Available Barber (Fastest)</option>
                  @for (barber of s.barbers; track barber.barberId) {
                    <option [value]="barber.barberId">{{ barber.displayName }}</option>
                  }
                </select>
              </div>

              <div>
                <p class="text-sm font-semibold text-ink">
                  Select Service(s) <span class="text-danger-ink">*</span>
                </p>
                <div class="mt-2 space-y-2">
                  @for (service of s.services; track service.serviceId) {
                    <button
                      type="button"
                      (click)="toggleService(service.serviceId)"
                      [attr.aria-pressed]="selectedServiceIds().includes(service.serviceId)"
                      class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-control border-2 px-3.5 py-3 text-left text-sm transition"
                      [class.border-pine]="selectedServiceIds().includes(service.serviceId)"
                      [class.bg-brass-soft/40]="selectedServiceIds().includes(service.serviceId)"
                      [class.border-border-subtle]="!selectedServiceIds().includes(service.serviceId)"
                    >
                      <span class="font-semibold text-ink">
                        {{ service.name }}
                        <span class="gs-money ml-1 text-xs font-normal text-ink-muted">({{ service.durationMinutes }}m)</span>
                      </span>
                      <span class="gs-money font-bold whitespace-nowrap text-brass-ink">
                        RM {{ service.price | number: '1.2-2' }}
                      </span>
                    </button>
                  }
                </div>
              </div>

              <button
                type="submit"
                [disabled]="submitting() || !guestName.trim() || selectedServiceIds().length === 0"
                class="min-h-12 w-full cursor-pointer rounded-control bg-pine px-4 text-sm font-bold text-pine-ink transition hover:bg-pine-hover disabled:cursor-not-allowed disabled:opacity-45"
              >
                {{ submitting() ? 'Issuing Ticket...' : 'Get Queue Number (RM ' + (totalPrice() | number: '1.2-2') + ')' }}
              </button>
            </form>
          </section>
        }
      </div>
    </main>
  `,
})
export class QueuePage implements OnInit {
    private readonly shopService = inject(ShopService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly slug = 'kedai-gunting-ali';

    protected readonly shop = signal<ShopPublicResponse | null>(null);
    protected readonly summary = signal<QueueSummaryResponse | null>(null);
    protected readonly activeTicket = signal<QueueTicketResponse | null>(null);

    protected guestName = '';
    protected phoneNumber = '';
    protected selectedBarberId = '';
    protected readonly selectedServiceIds = signal<string[]>([]);
    protected readonly submitting = signal(false);
    protected readonly formError = signal<string | null>(null);

    protected readonly totalPrice = computed(() => {
        const s = this.shop();
        if (!s) return 0;
        const ids = new Set(this.selectedServiceIds());
        return s.services.filter((item) => ids.has(item.serviceId)).reduce((sum, item) => sum + item.price, 0);
    });

    ngOnInit(): void {
        this.shopService.getShopBySlug(this.slug).subscribe({
            next: (data) => this.shop.set(data),
        });

        const savedId = localStorage.getItem(ACTIVE_TICKET_KEY);
        if (savedId) {
            this.loadTicket(savedId);
        }

        this.loadSummary();

        const timer = setInterval(() => this.refreshAll(), 15_000);
        this.destroyRef.onDestroy(() => clearInterval(timer));
    }

    protected refreshAll(): void {
        this.loadSummary();
        const ticket = this.activeTicket();
        if (ticket) {
            this.loadTicket(ticket.queueTicketId);
        }
    }

    protected toggleService(id: string): void {
        const current = this.selectedServiceIds();
        this.selectedServiceIds.set(
            current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
        );
    }

    protected submitJoin(): void {
        if (!this.guestName.trim() || this.selectedServiceIds().length === 0 || this.submitting()) return;

        this.submitting.set(true);
        this.formError.set(null);

        this.shopService
            .joinQueue(this.slug, {
                guestName: this.guestName.trim(),
                phoneNumber: this.phoneNumber.trim() || null,
                barberId: this.selectedBarberId || null,
                serviceIds: this.selectedServiceIds(),
            })
            .subscribe({
                next: (ticket) => {
                    this.submitting.set(false);
                    this.activeTicket.set(ticket);
                    localStorage.setItem(ACTIVE_TICKET_KEY, ticket.queueTicketId);
                    this.loadSummary();
                },
                error: (err) => {
                    this.submitting.set(false);
                    this.formError.set(err?.error?.message || 'Could not join queue. Please try again.');
                },
            });
    }

    protected clearSavedTicket(): void {
        localStorage.removeItem(ACTIVE_TICKET_KEY);
        this.activeTicket.set(null);
        this.guestName = '';
        this.phoneNumber = '';
        this.selectedServiceIds.set([]);
    }

    protected formatServiceNames(t: QueueTicketResponse): string {
        return t.services.map((s) => s.name).join(' + ');
    }

    private loadSummary(): void {
        this.shopService.getQueueSummary(this.slug).subscribe({
            next: (res) => this.summary.set(res),
        });
    }

    private loadTicket(ticketId: string): void {
        this.shopService.getQueueTicket(ticketId).subscribe({
            next: (ticket) => this.activeTicket.set(ticket),
            error: () => {
                localStorage.removeItem(ACTIVE_TICKET_KEY);
                this.activeTicket.set(null);
            },
        });
    }
}