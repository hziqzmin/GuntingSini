import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { BookingResponse, QueueSummaryResponse, QueueTicketResponse, ShopPublicResponse, ShopService } from './shop.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-public-shop-page',
  imports: [DecimalPipe, FormsModule, RouterLink],
  template: `
    <main class="min-h-screen bg-canvas text-ink">
      @if (auth.isAuthenticated() && auth.currentUser(); as user) {
        <div class="bg-ink text-white">
          <div class="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
            <span class="truncate">
              Signed in as <strong>{{ user.fullName }}</strong> ({{ user.role }})
            </span>
            <a
              routerLink="/dashboard"
              class="shrink-0 font-semibold whitespace-nowrap text-brass-highlight underline-offset-4 hover:underline"
            >
              ← Back to Dashboard
            </a>
          </div>
        </div>
      }

      @if (loading()) {
        <div class="mx-auto max-w-5xl px-4 py-16 text-center text-ink-secondary">
          Loading barbershop...
        </div>
      } @else if (error()) {
        <div class="mx-auto max-w-5xl px-4 py-10">
          <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-4 text-sm font-medium text-danger-ink">
            {{ error() }}
          </div>
        </div>
      } @else if (shop(); as s) {
        <!-- Heritage Pine Shop Hero -->
        <header class="bg-pine text-pine-ink">
          <div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
            <div class="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div class="min-w-0">
                <div class="mb-3 flex flex-wrap items-center gap-2">
                  @if (isOpenNow()) {
                    <span class="inline-flex items-center gap-1.5 rounded-pill bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                      <span class="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true"></span>
                      Open Now • Until {{ s.closingTime.slice(0, 5) }}
                    </span>
                  } @else {
                    <span class="inline-flex items-center gap-1.5 rounded-pill bg-danger-bg px-3 py-1 text-xs font-bold text-danger-ink">
                      <span aria-hidden="true">✕</span>
                      Closed • Opens {{ s.openingTime.slice(0, 5) }}
                    </span>
                  }
                  <span class="font-mono text-xs text-sidebar-muted">MYT (KL)</span>
                </div>

                <h1 class="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {{ s.name }}
                </h1>
                <p class="mt-2 text-sm text-sidebar-ink/90">{{ s.address }}</p>
              </div>

              <!-- Quick Contact Actions -->
              <div class="flex w-full gap-2.5 md:w-auto">
                <a
                  [href]="'tel:' + s.phone"
                  class="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-control border border-white/25 bg-white/10 px-4 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-white/20 md:flex-none"
                >
                  <span aria-hidden="true">📞</span> Call Shop
                </a>
                <a
                  [href]="whatsappUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-control bg-whatsapp px-4 text-xs font-semibold whitespace-nowrap text-white transition hover:opacity-95 md:flex-none"
                >
                  <span aria-hidden="true">💬</span> WhatsApp
                </a>
              </div>
            </div>
          </div>
        </header>

        <!-- Main Responsive Content -->
        <div class="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
          <!-- Live Walk-In Queue (or Active Ticket) Banner + Dual CTAs -->
          @if (myBooking(); as b) {
            <a
              [routerLink]="['/booking', b.bookingCode]"
              class="flex items-center justify-between gap-3 rounded-card border border-pine/30 bg-surface p-4 shadow-card transition hover:bg-surface-muted"
            >
              <div class="min-w-0">
                <p class="text-xs font-bold tracking-wider text-pine uppercase">Upcoming Appointment</p>
                <p class="mt-0.5 truncate text-sm font-bold text-ink">
                  <span class="gs-money text-brass-ink">{{ b.bookingCode }}</span> · {{ b.barberName }}
                </p>
              </div>
              <span class="shrink-0 rounded-control border border-pine px-3 py-1.5 text-xs font-bold whitespace-nowrap text-pine">
                View Booking →
              </span>
            </a>
          }
          <section class="grid gap-4 md:grid-cols-[1.2fr_1fr] md:items-center">
            @if (myTicket(); as t) {
              <a
                routerLink="/queue"
                class="flex items-center justify-between gap-3 rounded-card border-2 border-pine bg-success-bg p-4 shadow-card transition hover:opacity-95"
              >
                <div class="min-w-0">
                  <p class="text-xs font-bold tracking-wider text-success-ink uppercase">
                    Your Active Queue Ticket
                  </p>
                  <p class="mt-0.5 text-sm font-extrabold text-ink">
                    <span class="gs-money text-base text-pine">{{ t.ticketLabel }}</span>
                    @if (t.status === 'CALLED') {
                      · You're being called! Head to the chair
                    } @else if (t.status === 'IN_PROGRESS') {
                      · Now in the chair
                    } @else {
                      · {{ t.aheadCount === 0 ? 'You are next!' : t.aheadCount + ' ahead (~' + t.estimatedWaitMinutes + 'm)' }}
                    }
                  </p>
                </div>
                <span class="shrink-0 rounded-control bg-pine px-3 py-2 text-xs font-bold whitespace-nowrap text-pine-ink">
                  Show Ticket →
                </span>
              </a>
            } @else {
              <a
                routerLink="/queue"
                class="flex items-center justify-between gap-3 rounded-card border border-brass bg-brass-soft p-4 transition hover:shadow-card"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <div
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brass text-base font-bold text-white"
                    aria-hidden="true"
                  >
                    ◷
                  </div>
                  <div class="min-w-0">
                    <p class="text-xs font-bold tracking-wider text-brass-ink uppercase">
                      Live Walk-In Queue
                    </p>
                    @if (queue(); as q) {
                      @if (q.waitingCount === 0) {
                        <p class="text-sm font-bold text-ink">No wait right now • Walk in anytime</p>
                      } @else {
                        <p class="gs-money text-sm font-bold text-ink">
                          {{ q.waitingCount }} waiting • Est. ~{{ q.estimatedWaitMinutes }} mins
                        </p>
                      }
                    } @else {
                      <p class="gs-money text-sm font-bold text-ink">
                        Open {{ s.openingTime.slice(0, 5) }} – {{ s.closingTime.slice(0, 5) }} MYT
                      </p>
                    }
                  </div>
                </div>
                <span class="shrink-0 rounded-pill bg-success-bg px-2.5 py-1 text-xs font-bold text-success-ink">
                  Live →
                </span>
              </a>
            }

            <div class="grid grid-cols-2 gap-2.5">
              <a
                routerLink="/book"
                class="flex min-h-12 items-center justify-center rounded-control bg-pine px-3 text-center text-sm font-bold text-pine-ink transition hover:bg-pine-hover"
              >
                Book Appointment
              </a>
              <a
                routerLink="/queue"
                class="flex min-h-12 items-center justify-center rounded-control border-2 border-pine bg-surface px-3 text-center text-sm font-bold text-ink transition hover:bg-surface-muted"
              >
                Walk-in Queue
              </a>
            </div>
          </section>

          <!-- Services Menu + Live Category Filter -->
          <section>
            <div class="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 class="font-display text-xl font-bold text-ink sm:text-2xl">Services Menu</h2>
              <span class="text-xs text-ink-secondary">{{ filteredServices().length }} services</span>
            </div>

            <div
              class="mb-4 flex items-center gap-2 overflow-x-auto pb-1"
              role="group"
              aria-label="Filter services by category"
            >
              @for (cat of categories(); track cat) {
                <button
                  type="button"
                  (click)="selectedCategory.set(cat)"
                  [attr.aria-pressed]="selectedCategory() === cat"
                  class="min-h-10 shrink-0 cursor-pointer rounded-pill border px-4 text-xs font-semibold transition"
                  [class.bg-pine]="selectedCategory() === cat"
                  [class.text-pine-ink]="selectedCategory() === cat"
                  [class.border-pine]="selectedCategory() === cat"
                  [class.bg-surface]="selectedCategory() !== cat"
                  [class.text-ink]="selectedCategory() !== cat"
                  [class.border-border-subtle]="selectedCategory() !== cat"
                >
                  {{ formatCategory(cat) }}
                </button>
              }
            </div>

            <ul class="grid gap-3 md:grid-cols-2">
              @for (service of filteredServices(); track service.serviceId) {
                <li class="flex items-start justify-between gap-3 rounded-card border border-border-subtle bg-surface p-4 shadow-card">
                  <div class="min-w-0 space-y-1.5">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="font-display text-base font-bold text-ink">{{ service.name }}</h3>
                      <span class="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-xs font-semibold text-ink-secondary">
                        {{ service.category }}
                      </span>
                    </div>
                    @if (service.description) {
                      <p class="text-xs text-ink-secondary sm:text-sm">{{ service.description }}</p>
                    }
                    <p class="gs-money text-xs font-medium text-ink-muted">
                      ◷ {{ service.durationMinutes }} mins
                    </p>
                  </div>

                  <div class="flex shrink-0 flex-col items-end gap-2.5">
                    <span class="gs-money text-sm font-extrabold whitespace-nowrap text-brass-ink sm:text-base">
                      RM {{ service.price | number: '1.2-2' }}
                    </span>
                    <a
                      [routerLink]="['/book']"
                      [queryParams]="{ serviceId: service.serviceId }"
                      class="flex min-h-10 items-center justify-center rounded-control border border-pine bg-surface px-3.5 text-xs font-bold text-ink transition hover:bg-surface-muted"
                    >
                      Book
                    </a>
                  </div>
                </li>
              } @empty {
                <li class="rounded-card border border-border-subtle bg-surface p-6 text-center text-sm text-ink-secondary md:col-span-2">
                  No services found in this category.
                </li>
              }
            </ul>
          </section>

          <!-- Our Barbers Strip -->
          @if (s.barbers.length > 0) {
            <section>
              <div class="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 class="font-display text-xl font-bold text-ink sm:text-2xl">Our Barbers</h2>
                <span class="text-xs text-ink-secondary">{{ s.barbers.length }} barbers on team</span>
              </div>

              <ul class="grid gap-3 sm:grid-cols-2">
                @for (barber of s.barbers; track barber.barberId) {
                  <li class="flex items-center justify-between gap-4 rounded-card border border-border-subtle bg-surface p-4 shadow-card">
                    <div class="flex min-w-0 items-center gap-3.5">
                      <div
                        class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine font-display text-sm font-bold text-pine-ink"
                        aria-hidden="true"
                      >
                        {{ initials(barber.displayName) }}
                      </div>
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <h3 class="font-display text-base font-bold text-ink">{{ barber.displayName }}</h3>
                          @if (barber.isAvailable) {
                            <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2 py-0.5 text-xs font-bold text-success-ink">
                              ● Available
                            </span>
                          } @else {
                            <span class="inline-flex items-center gap-1 rounded-pill bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-secondary">
                              ○ Off Today
                            </span>
                          }
                        </div>
                        @if (barber.bio) {
                          <p class="mt-0.5 truncate text-xs text-ink-secondary sm:text-sm">{{ barber.bio }}</p>
                        }
                      </div>
                    </div>

                    <a
                      [routerLink]="['/book']"
                      [queryParams]="{ barberId: barber.barberId }"
                      class="flex min-h-10 shrink-0 items-center justify-center rounded-control border border-pine bg-surface px-3.5 text-xs font-bold whitespace-nowrap text-ink transition hover:bg-surface-muted"
                    >
                      Book
                    </a>
                  </li>
                }
              </ul>
            </section>
          }

          <!-- Lookup Existing Booking by Code -->
          <section class="rounded-card border border-border-subtle bg-surface p-4 shadow-card">
            <form (ngSubmit)="findBooking()" class="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <label for="lookupCode" class="text-xs font-semibold text-ink-secondary">
                Already booked? Enter your reference code to view, confirm, or cancel:
              </label>
              <div class="flex gap-2">
                <input
                  id="lookupCode"
                  name="lookupCode"
                  type="text"
                  [(ngModel)]="lookupCode"
                  placeholder="GS-XXXXXX"
                  class="gs-money w-36 rounded-control border border-border-control bg-canvas px-3 py-2 text-xs font-bold uppercase text-ink"
                />
                <button
                  type="submit"
                  [disabled]="!lookupCode.trim()"
                  class="min-h-10 cursor-pointer rounded-control bg-pine px-4 text-xs font-bold text-pine-ink hover:bg-pine-hover disabled:opacity-45"
                >
                  Find
                </button>
              </div>
            </form>
          </section>
          <!-- Footer -->
          <footer class="border-t border-border-subtle pt-5 text-center text-xs text-ink-muted">
            <p>Pay at counter with <strong>Cash</strong> or <strong>DuitNow QR</strong></p>
            <p class="mt-1.5">
              Powered by <strong>GuntingSini</strong>
            </p>
            <p class="mt-1.5">
              @if (auth.isAuthenticated()) {
                <a routerLink="/dashboard" class="font-semibold text-pine underline-offset-4 hover:underline">
                  Back to Dashboard →
                </a>
              } @else {
                <a routerLink="/login" class="font-semibold text-pine underline-offset-4 hover:underline">
                  Staff Login →
                </a>
              }
            </p>
          </footer>
        </div>
      }
    </main>
  `,
})
export class PublicShopPage implements OnInit {
  private readonly shopService = inject(ShopService);
  protected readonly auth = inject(AuthService);
  protected readonly myTicket = signal<QueueTicketResponse | null>(null);
  protected readonly shop = signal<ShopPublicResponse | null>(null);
  protected readonly queue = signal<QueueSummaryResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly selectedCategory = signal('ALL');
  private readonly router = inject(Router);
  protected readonly myBooking = signal<BookingResponse | null>(null);
  protected lookupCode = '';

  protected readonly categories = computed(() => {
    const s = this.shop();
    if (!s) return ['ALL'];
    const unique = Array.from(new Set(s.services.map((item) => item.category))).sort();
    return ['ALL', ...unique];
  });

  protected readonly filteredServices = computed(() => {
    const s = this.shop();
    if (!s) return [];
    const active = this.selectedCategory();
    return active === 'ALL' ? s.services : s.services.filter((item) => item.category === active);
  });

  protected readonly whatsappUrl = computed(() => {
    const s = this.shop();
    if (!s) return '#';
    const digits = s.phone.replace(/\D/g, '');
    const text = encodeURIComponent(`Hi ${s.name}, I'd like to ask about a haircut slot.`);
    return `https://wa.me/${digits}?text=${text}`;
  });

  protected readonly isOpenNow = computed(() => {
    const s = this.shop();
    if (!s) return false;
    const nowTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: s.timezone || 'Asia/Kuala_Lumpur',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());

    const open = s.openingTime.slice(0, 5);
    const close = s.closingTime.slice(0, 5);
    return close > open ? nowTime >= open && nowTime < close : nowTime >= open || nowTime < close;
  });

  ngOnInit():
    void {
    this.shopService.getShopBySlug('kedai-gunting-ali').subscribe({
      next: (data) => {
        this.shop.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load barbershop details. Is the backend running?');
        this.loading.set(false);
      },
    })
    const savedTicketId = localStorage.getItem('gs_active_queue_ticket');
    if (savedTicketId) {
      this.shopService.getQueueTicket(savedTicketId).subscribe({
        next: (ticket) => {
          if (ticket.status === 'WAITING' || ticket.status === 'CALLED' || ticket.status === 'IN_PROGRESS') {
            this.myTicket.set(ticket);
          } else {
            localStorage.removeItem('gs_active_queue_ticket');
          }
        },
        error: () => localStorage.removeItem('gs_active_queue_ticket'),
      });
    };

    const savedBookingCode = localStorage.getItem('gs_last_booking_code');
    if (savedBookingCode) {
      this.shopService.getBooking(savedBookingCode).subscribe({
        next: (booking) => {
          if (booking.status === 'PENDING' || booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS') {
            this.myBooking.set(booking);
          } else {
            localStorage.removeItem('gs_last_booking_code');
          }
        },
        error: () => localStorage.removeItem('gs_last_booking_code'),
      });
    }

    this.shopService.getQueueSummary('kedai-gunting-ali').subscribe({
      next: (q) => this.queue.set(q),
      error: () => {
        // Non-fatal: banner gracefully falls back to opening hours
      },
    });
  }

  protected findBooking(): void {
    const code = this.lookupCode.trim().toUpperCase();
    if (!code) return;
    this.router.navigate(['/booking', code]);
  }

  protected formatCategory(cat: string): string {
    if (cat === 'ALL') return 'All';
    return cat.charAt(0) + cat.slice(1).toLowerCase();
  }

  protected initials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
}