import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ShopPublicResponse, ShopService } from '../public/shop.service';
import {
  BarberScheduleResponse,
  BarberWorkspaceService,
  StaffBookingItem,
  StaffQueueItem,
} from './barber-workspace.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [DecimalPipe, FormsModule, NgTemplateOutlet, RouterLink],
  template: `
    @if (auth.currentUser(); as user) {
      @if (user.role === 'OWNER') {
        <!-- OWNER SHELL -->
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
                  Daily Operations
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
                <p class="font-semibold text-white">{{ user.fullName }}</p>
                <p class="mt-0.5 truncate text-sidebar-muted">{{ user.email }}</p>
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
            <div class="mx-auto max-w-5xl space-y-6">
              <header class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2.5 py-0.5 font-mono text-xs font-bold text-success-ink">
                    ● {{ user.role }}
                  </span>
                  <h1 class="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
                    Today's Floor — {{ schedule()?.date || 'Loading...' }}
                  </h1>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    (click)="openWalkInModal()"
                    class="min-h-11 cursor-pointer rounded-control bg-pine px-4 text-sm font-bold text-pine-ink transition hover:bg-pine-hover"
                  >
                    + Add Walk-In
                  </button>
                  <button
                    type="button"
                    (click)="loadSchedule()"
                    class="min-h-11 cursor-pointer rounded-control border border-border-control bg-surface px-3.5 text-xs font-bold text-ink hover:bg-surface-muted"
                  >
                    ↻ Refresh
                  </button>
                </div>
              </header>

              <ng-container *ngTemplateOutlet="dailyWorkspace"></ng-container>
            </div>
          </main>
        </div>
      } @else {
        <!-- BARBER MOBILE-FIRST SHELL -->
        <main class="min-h-screen bg-canvas px-4 py-6 sm:px-6">
          <div class="mx-auto max-w-3xl space-y-5">
            <header class="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border-subtle bg-surface p-4 shadow-card">
              <div class="flex items-center gap-3">
                <div
                  class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pine font-display text-sm font-bold text-brass-highlight"
                  aria-hidden="true"
                >
                  {{ user.fullName.slice(0, 2).toUpperCase() }}
                </div>
                <div>
                  <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2 py-0.5 font-mono text-xs font-bold text-success-ink">
                    ● {{ user.role }}
                  </span>
                  <h1 class="mt-0.5 font-display text-lg font-bold text-ink">{{ user.fullName }}</h1>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="openWalkInModal()"
                  class="min-h-10 cursor-pointer rounded-control bg-pine px-3.5 text-xs font-bold text-pine-ink hover:bg-pine-hover"
                >
                  + Walk-In
                </button>
                <a
                  routerLink="/"
                  class="flex min-h-10 items-center rounded-control border border-border-subtle bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-muted"
                >
                  Public Shop
                </a>
                <button
                  type="button"
                  (click)="onLogout()"
                  class="min-h-10 cursor-pointer rounded-control border border-border-control bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-muted"
                >
                  Sign out
                </button>
              </div>
            </header>

            <ng-container *ngTemplateOutlet="dailyWorkspace"></ng-container>
          </div>
        </main>
      }

      <!-- SHARED DAILY WORKSPACE TEMPLATE -->
      <ng-template #dailyWorkspace>
        @if (error()) {
          <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-3.5 text-sm font-medium text-danger-ink">
            {{ error() }}
          </div>
        }

        <!-- Live Today Counters + Scope Toggle -->
        <section class="flex flex-wrap items-center justify-between gap-3">
          <div class="grid flex-1 grid-cols-3 gap-2.5 sm:max-w-lg">
            <div class="rounded-card border border-border-subtle bg-surface p-3.5 shadow-card">
              <p class="text-xs text-ink-secondary">In Queue</p>
              <p class="gs-money mt-1 text-2xl font-extrabold text-brass-ink">{{ activeQueueCount() }}</p>
            </div>
            <div class="rounded-card border border-border-subtle bg-surface p-3.5 shadow-card">
              <p class="text-xs text-ink-secondary">Bookings</p>
              <p class="gs-money mt-1 text-2xl font-extrabold text-pine">{{ activeBookingsCount() }}</p>
            </div>
            <div class="rounded-card border border-border-subtle bg-surface p-3.5 shadow-card">
              <p class="text-xs text-ink-secondary">Completed</p>
              <p class="gs-money mt-1 text-2xl font-extrabold text-success-ink">{{ completedTodayCount() }}</p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 rounded-control border border-border-subtle bg-surface p-1">
            <button
              type="button"
              (click)="setOnlyMine(false)"
              class="min-h-9 cursor-pointer rounded-md px-3 text-xs font-bold transition"
              [class.bg-pine]="!onlyMine()"
              [class.text-pine-ink]="!onlyMine()"
              [class.text-ink-secondary]="onlyMine()"
            >
              All Shop
            </button>
            <button
              type="button"
              (click)="setOnlyMine(true)"
              class="min-h-9 cursor-pointer rounded-md px-3 text-xs font-bold transition"
              [class.bg-pine]="onlyMine()"
              [class.text-pine-ink]="onlyMine()"
              [class.text-ink-secondary]="!onlyMine()"
            >
              My Chair
            </button>
          </div>
        </section>

        <!-- LIVE WALK-IN QUEUE -->
        <section class="space-y-3">
          <div class="flex items-baseline justify-between">
            <h2 class="font-display text-lg font-bold text-ink sm:text-xl">Live Walk-In Queue</h2>
            <span class="text-xs text-ink-secondary">{{ schedule()?.queue?.length ?? 0 }} tickets today</span>
          </div>

          @if (loading() && !schedule()) {
            <div class="rounded-card border border-border-subtle bg-surface p-6 text-center text-sm text-ink-secondary">
              Loading today's queue...
            </div>
          } @else {
            <ul class="space-y-2.5">
              @for (t of schedule()?.queue ?? []; track t.queueTicketId) {
                <li class="flex flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface p-4 shadow-card sm:flex-row sm:items-center">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="gs-money rounded-md bg-pine px-2 py-0.5 text-sm font-extrabold text-pine-ink">
                        {{ t.ticketLabel }}
                      </span>
                      <span class="font-display text-base font-bold text-ink">{{ t.guestName }}</span>
                      <span
                        class="rounded-pill px-2.5 py-0.5 font-mono text-[11px] font-bold"
                        [class.bg-warn-bg]="t.status === 'WAITING'"
                        [class.text-warn-ink]="t.status === 'WAITING'"
                        [class.bg-info-bg]="t.status === 'CALLED' || t.status === 'IN_PROGRESS'"
                        [class.text-info-ink]="t.status === 'CALLED' || t.status === 'IN_PROGRESS'"
                        [class.bg-success-bg]="t.status === 'COMPLETED'"
                        [class.text-success-ink]="t.status === 'COMPLETED'"
                        [class.bg-surface-muted]="t.status === 'SKIPPED' || t.status === 'CANCELLED'"
                        [class.text-ink-secondary]="t.status === 'SKIPPED' || t.status === 'CANCELLED'"
                      >
                        {{ t.status }}
                      </span>
                    </div>
                    <p class="text-xs text-ink-secondary">
                      {{ t.serviceNames.join(' + ') }} · {{ t.barberName }} ·
                      <span class="gs-money font-bold text-brass-ink">RM {{ t.totalPrice | number: '1.2-2' }}</span>
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    @if (t.status === 'WAITING') {
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'call')"
                        class="min-h-10 cursor-pointer rounded-control bg-pine px-3.5 text-xs font-bold text-pine-ink hover:bg-pine-hover"
                      >
                        Call
                      </button>
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'skip')"
                        class="min-h-10 cursor-pointer rounded-control border border-border-control bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-muted"
                      >
                        Skip
                      </button>
                    } @else if (t.status === 'CALLED') {
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'start')"
                        class="min-h-10 cursor-pointer rounded-control bg-pine px-3.5 text-xs font-bold text-pine-ink hover:bg-pine-hover"
                      >
                        Start Cut
                      </button>
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'skip')"
                        class="min-h-10 cursor-pointer rounded-control border border-border-control bg-surface px-3 text-xs font-semibold text-ink hover:bg-surface-muted"
                      >
                        Skip
                      </button>
                    } @else if (t.status === 'IN_PROGRESS') {
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'complete')"
                        class="min-h-10 cursor-pointer rounded-control bg-whatsapp px-3.5 text-xs font-bold text-white hover:opacity-95"
                      >
                        ✓ Complete
                      </button>
                    } @else if (t.status === 'SKIPPED') {
                      <button
                        type="button"
                        [disabled]="busyId() === t.queueTicketId"
                        (click)="runQueueAction(t, 'call')"
                        class="min-h-10 cursor-pointer rounded-control border border-pine bg-surface px-3 text-xs font-bold text-ink hover:bg-surface-muted"
                      >
                        Re-Call
                      </button>
                    }
                  </div>
                </li>
              } @empty {
                <li class="rounded-card border border-border-subtle bg-surface p-6 text-center text-sm text-ink-secondary">
                  No walk-in queue tickets today yet.
                </li>
              }
            </ul>
          }
        </section>

        <!-- TODAY'S SCHEDULED BOOKINGS -->
        <section class="space-y-3">
          <div class="flex items-baseline justify-between">
            <h2 class="font-display text-lg font-bold text-ink sm:text-xl">Today's Bookings</h2>
            <span class="text-xs text-ink-secondary">{{ schedule()?.bookings?.length ?? 0 }} scheduled</span>
          </div>

          <ul class="space-y-2.5">
            @for (b of schedule()?.bookings ?? []; track b.bookingId) {
              <li class="flex flex-col justify-between gap-3 rounded-card border border-border-subtle bg-surface p-4 shadow-card sm:flex-row sm:items-center">
                <div class="min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="gs-money rounded-md bg-brass-soft px-2 py-0.5 text-sm font-extrabold text-brass-ink">
                      {{ formatTime(b.startTime) }}
                    </span>
                    <span class="font-display text-base font-bold text-ink">{{ b.customerName }}</span>
                    <span class="font-mono text-xs text-ink-muted">{{ b.bookingCode }}</span>
                    <span
                      class="rounded-pill px-2.5 py-0.5 font-mono text-[11px] font-bold"
                      [class.bg-warn-bg]="b.status === 'PENDING'"
                      [class.text-warn-ink]="b.status === 'PENDING'"
                      [class.bg-success-bg]="b.status === 'CONFIRMED' || b.status === 'COMPLETED'"
                      [class.text-success-ink]="b.status === 'CONFIRMED' || b.status === 'COMPLETED'"
                      [class.bg-info-bg]="b.status === 'IN_PROGRESS'"
                      [class.text-info-ink]="b.status === 'IN_PROGRESS'"
                      [class.bg-danger-bg]="b.status === 'CANCELLED' || b.status === 'NO_SHOW'"
                      [class.text-danger-ink]="b.status === 'CANCELLED' || b.status === 'NO_SHOW'"
                    >
                      {{ b.status }}
                    </span>
                    @if (b.customerNoShowCount > 0) {
                      <span class="rounded-pill bg-danger-bg px-2 py-0.5 text-[11px] font-bold text-danger-ink">
                        ⚠ {{ b.customerNoShowCount }} no-show(s)
                      </span>
                    }
                  </div>
                  <p class="text-xs text-ink-secondary">
                    {{ b.serviceNames.join(' + ') }} · {{ b.barberName }} ·
                    <span class="gs-money font-bold text-brass-ink">RM {{ b.totalPrice | number: '1.2-2' }}</span>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  @if (b.customerPhone) {
                    <a
                      [href]="whatsappReminderUrl(b)"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="flex min-h-10 items-center rounded-control bg-whatsapp-soft px-3 text-xs font-bold text-whatsapp-ink hover:opacity-90"
                    >
                      💬 Remind
                    </a>
                  }
                  @if (b.status === 'PENDING' || b.status === 'CONFIRMED') {
                    <button
                      type="button"
                      [disabled]="busyId() === b.bookingId"
                      (click)="runBookingAction(b, 'start')"
                      class="min-h-10 cursor-pointer rounded-control bg-pine px-3.5 text-xs font-bold text-pine-ink hover:bg-pine-hover"
                    >
                      Start
                    </button>
                    <button
                      type="button"
                      [disabled]="busyId() === b.bookingId"
                      (click)="runBookingAction(b, 'no-show')"
                      class="min-h-10 cursor-pointer rounded-control border border-danger-ink/35 bg-danger-bg px-3 text-xs font-bold text-danger-ink hover:opacity-90"
                    >
                      No-Show
                    </button>
                  } @else if (b.status === 'IN_PROGRESS') {
                    <button
                      type="button"
                      [disabled]="busyId() === b.bookingId"
                      (click)="runBookingAction(b, 'complete')"
                      class="min-h-10 cursor-pointer rounded-control bg-whatsapp px-3.5 text-xs font-bold text-white hover:opacity-95"
                    >
                      ✓ Complete
                    </button>
                  }
                </div>
              </li>
            } @empty {
              <li class="rounded-card border border-border-subtle bg-surface p-6 text-center text-sm text-ink-secondary">
                No scheduled bookings for today.
              </li>
            }
          </ul>
        </section>
      </ng-template>

      <!-- MANUAL WALK-IN NATIVE DIALOG -->
      <dialog
        #walkInDialog
        class="m-auto w-[min(92vw,28rem)] rounded-card border border-border-subtle bg-surface p-5 text-ink shadow-modal"
      >
        <div class="flex items-center justify-between border-b border-border-subtle pb-3">
          <h2 class="font-display text-lg font-bold text-ink">Add Walk-In Customer</h2>
          <button
            type="button"
            (click)="closeWalkInModal()"
            class="min-h-9 cursor-pointer rounded-md px-2 text-sm font-bold text-ink-secondary hover:bg-surface-muted"
          >
            ✕
          </button>
        </div>

        @if (modalError()) {
          <div class="mt-3 rounded-control border border-danger-ink/20 bg-danger-bg p-3 text-xs font-medium text-danger-ink">
            {{ modalError() }}
          </div>
        }

        <form (ngSubmit)="submitManualWalkIn()" class="mt-4 space-y-4">
          <div>
            <label for="walkInName" class="block text-xs font-semibold text-ink">Customer Name *</label>
            <input
              id="walkInName"
              name="walkInName"
              type="text"
              required
              [(ngModel)]="walkInName"
              placeholder="e.g. Encik Zul"
              class="mt-1 w-full rounded-control border border-border-control bg-surface px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label for="walkInPhone" class="block text-xs font-semibold text-ink">Phone (optional)</label>
            <input
              id="walkInPhone"
              name="walkInPhone"
              type="tel"
              [(ngModel)]="walkInPhone"
              placeholder="e.g. 012-345 6789"
              class="mt-1 w-full rounded-control border border-border-control bg-surface px-3 py-2 text-sm"
            />
          </div>

          <div>
            <p class="text-xs font-semibold text-ink">Select Service(s) *</p>
            <div class="mt-1.5 max-h-48 space-y-1.5 overflow-y-auto">
              @for (svc of shop()?.services ?? []; track svc.serviceId) {
                <button
                  type="button"
                  (click)="toggleWalkInService(svc.serviceId)"
                  class="flex w-full cursor-pointer items-center justify-between rounded-control border px-3 py-2 text-left text-xs"
                  [class.border-pine]="walkInServiceIds().includes(svc.serviceId)"
                  [class.bg-brass-soft]="walkInServiceIds().includes(svc.serviceId)"
                  [class.border-border-subtle]="!walkInServiceIds().includes(svc.serviceId)"
                >
                  <span class="font-semibold">{{ svc.name }}</span>
                  <span class="gs-money font-bold text-brass-ink">RM {{ svc.price | number: '1.2-2' }}</span>
                </button>
              }
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="closeWalkInModal()"
              class="min-h-10 cursor-pointer rounded-control border border-border-control px-4 text-xs font-bold text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="savingWalkIn() || !walkInName.trim() || walkInServiceIds().length === 0"
              class="min-h-10 cursor-pointer rounded-control bg-pine px-4 text-xs font-bold text-pine-ink disabled:opacity-45"
            >
              {{ savingWalkIn() ? 'Adding...' : 'Add to Queue' }}
            </button>
          </div>
        </form>
      </dialog>
    }
  `,
})
export class DashboardPage implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly workspace = inject(BarberWorkspaceService);
  private readonly shopService = inject(ShopService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly walkInDialog = viewChild<ElementRef<HTMLDialogElement>>('walkInDialog');

  protected readonly schedule = signal<BarberScheduleResponse | null>(null);
  protected readonly shop = signal<ShopPublicResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly onlyMine = signal(false);
  protected readonly busyId = signal<string | null>(null);

  protected walkInName = '';
  protected walkInPhone = '';
  protected readonly walkInServiceIds = signal<string[]>([]);
  protected readonly savingWalkIn = signal(false);
  protected readonly modalError = signal<string | null>(null);

  protected readonly activeQueueCount = computed(() =>
    (this.schedule()?.queue ?? []).filter(
      (t) => t.status === 'WAITING' || t.status === 'CALLED' || t.status === 'IN_PROGRESS'
    ).length
  );

  protected readonly activeBookingsCount = computed(() =>
    (this.schedule()?.bookings ?? []).filter(
      (b) => b.status === 'PENDING' || b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'
    ).length
  );

  protected readonly completedTodayCount = computed(() => {
    const qDone = (this.schedule()?.queue ?? []).filter((t) => t.status === 'COMPLETED').length;
    const bDone = (this.schedule()?.bookings ?? []).filter((b) => b.status === 'COMPLETED').length;
    return qDone + bDone;
  });

  ngOnInit(): void {
    this.auth.fetchMe().subscribe({
      next: () => {
        this.loadSchedule();
        this.shopService.getShopBySlug('kedai-gunting-ali').subscribe({
          next: (s) => this.shop.set(s),
        });
      },
      error: () => this.onLogout(),
    });

    const timer = setInterval(() => this.loadSchedule(), 20_000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  protected setOnlyMine(val: boolean): void {
    this.onlyMine.set(val);
    this.loadSchedule();
  }

  protected loadSchedule(): void {
    this.loading.set(true);
    this.workspace.getTodaySchedule(this.onlyMine()).subscribe({
      next: (data) => {
        this.schedule.set(data);
        this.error.set(null);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Could not load today’s schedule.');
        this.loading.set(false);
      },
    });
  }

  protected runQueueAction(
    ticket: StaffQueueItem,
    action: 'call' | 'start' | 'complete' | 'skip' | 'cancel'
  ): void {
    this.busyId.set(ticket.queueTicketId);
    this.workspace.queueAction(ticket.queueTicketId, action).subscribe({
      next: () => {
        this.busyId.set(null);
        this.loadSchedule();
      },
      error: (err) => {
        this.busyId.set(null);
        this.error.set(err?.error?.message || 'Could not update queue ticket.');
      },
    });
  }

  protected runBookingAction(
    booking: StaffBookingItem,
    action: 'start' | 'complete' | 'cancel' | 'no-show'
  ): void {
    this.busyId.set(booking.bookingId);
    this.workspace.bookingAction(booking.bookingId, action).subscribe({
      next: () => {
        this.busyId.set(null);
        this.loadSchedule();
      },
      error: (err) => {
        this.busyId.set(null);
        this.error.set(err?.error?.message || 'Could not update booking.');
      },
    });
  }

  protected openWalkInModal(): void {
    this.walkInName = '';
    this.walkInPhone = '';
    this.walkInServiceIds.set([]);
    this.modalError.set(null);
    this.walkInDialog()?.nativeElement.showModal();
  }

  protected closeWalkInModal(): void {
    this.walkInDialog()?.nativeElement.close();
  }

  protected toggleWalkInService(id: string): void {
    const cur = this.walkInServiceIds();
    this.walkInServiceIds.set(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }

  protected submitManualWalkIn(): void {
    if (!this.walkInName.trim() || this.walkInServiceIds().length === 0 || this.savingWalkIn()) return;

    this.savingWalkIn.set(true);
    this.modalError.set(null);

    this.workspace
      .addManualWalkIn({
        guestName: this.walkInName.trim(),
        phoneNumber: this.walkInPhone.trim() || null,
        barberId: this.auth.currentUser()?.barberId ?? null,
        serviceIds: this.walkInServiceIds(),
      })
      .subscribe({
        next: () => {
          this.savingWalkIn.set(false);
          this.closeWalkInModal();
          this.loadSchedule();
        },
        error: (err) => {
          this.savingWalkIn.set(false);
          this.modalError.set(err?.error?.message || 'Could not add walk-in customer.');
        },
      });
  }

  protected formatTime(iso: string): string {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(iso));
  }

  protected whatsappReminderUrl(b: StaffBookingItem): string {
    const digits = (b.customerPhone ?? '').replace(/\D/g, '');
    const time = this.formatTime(b.startTime);
    const text = encodeURIComponent(
      `Hi ${b.customerName}, friendly reminder for your haircut at ${time} MYT today with ${b.barberName} (Ref: ${b.bookingCode}). See you soon!`
    );
    return `https://wa.me/${digits}?text=${text}`;
  }

  protected onLogout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}