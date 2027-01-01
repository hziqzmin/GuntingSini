import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
    AvailabilityResponse,
    ShopPublicResponse,
    ShopService,
    TimeSlot,
} from './shop.service';

interface DateOption {
    iso: string;
    weekday: string;
    dayNum: string;
    month: string;
}

@Component({
    selector: 'app-booking-page',
    imports: [DecimalPipe, FormsModule, RouterLink],
    template: `
    <main class="min-h-screen bg-canvas pb-32 text-ink">
      <!-- Top Bar -->
      <header class="border-b border-border-subtle bg-surface">
        <div class="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <a
            routerLink="/"
            class="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-pine hover:underline"
          >
            ← Back to Shop
          </a>
          <span class="font-display text-sm font-bold text-ink">Book Appointment</span>
          <span class="gs-money text-xs font-semibold text-ink-secondary">Step {{ step() }} / 4</span>
        </div>

        <!-- Stepper Progress Bar -->
        <div class="mx-auto max-w-2xl px-4 pb-3 sm:px-6">
          <div class="grid grid-cols-4 gap-1.5">
            @for (n of [1, 2, 3, 4]; track n) {
              <div
                class="h-1.5 rounded-full transition"
                [class.bg-pine]="n <= step()"
                [class.bg-surface-muted]="n > step()"
              ></div>
            }
          </div>
        </div>
      </header>

      <div class="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6">
        @if (loadingShop()) {
          <div class="py-12 text-center text-sm text-ink-secondary">Loading shop services...</div>
        } @else if (shopError()) {
          <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-4 text-sm font-medium text-danger-ink">
            {{ shopError() }}
          </div>
        } @else if (shop(); as s) {
          <!-- STEP 1: Select Services -->
          @if (step() === 1) {
            <section class="space-y-4">
              <div>
                <h1 class="font-display text-2xl font-bold text-ink">Select Services</h1>
                <p class="mt-1 text-sm text-ink-secondary">
                  Pick one or more services. Duration and total RM update automatically.
                </p>
              </div>

              <ul class="space-y-2.5">
                @for (service of s.services; track service.serviceId) {
                  <li>
                    <button
                      type="button"
                      (click)="toggleService(service.serviceId)"
                      [attr.aria-pressed]="isServiceSelected(service.serviceId)"
                      class="flex w-full cursor-pointer items-start justify-between gap-3 rounded-card border-2 bg-surface p-4 text-left shadow-card transition"
                      [class.border-pine]="isServiceSelected(service.serviceId)"
                      [class.bg-brass-soft/40]="isServiceSelected(service.serviceId)"
                      [class.border-border-subtle]="!isServiceSelected(service.serviceId)"
                    >
                      <div class="flex min-w-0 items-start gap-3">
                        <span
                          class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs font-bold"
                          [class.bg-pine]="isServiceSelected(service.serviceId)"
                          [class.border-pine]="isServiceSelected(service.serviceId)"
                          [class.text-white]="isServiceSelected(service.serviceId)"
                          [class.border-border-control]="!isServiceSelected(service.serviceId)"
                          aria-hidden="true"
                        >
                          @if (isServiceSelected(service.serviceId)) { ✓ }
                        </span>
                        <div class="min-w-0">
                          <p class="font-display text-base font-bold text-ink">{{ service.name }}</p>
                          @if (service.description) {
                            <p class="mt-0.5 text-xs text-ink-secondary">{{ service.description }}</p>
                          }
                          <p class="gs-money mt-1 text-xs font-medium text-ink-muted">
                            ◷ {{ service.durationMinutes }} mins
                          </p>
                        </div>
                      </div>
                      <span class="gs-money shrink-0 text-sm font-extrabold whitespace-nowrap text-brass-ink">
                        RM {{ service.price | number: '1.2-2' }}
                      </span>
                    </button>
                  </li>
                }
              </ul>
            </section>
          }

          <!-- STEP 2: Choose Barber -->
          @if (step() === 2) {
            <section class="space-y-4">
              <div>
                <h1 class="font-display text-2xl font-bold text-ink">Choose Your Barber</h1>
                <p class="mt-1 text-sm text-ink-secondary">Select who you'd like to cut with.</p>
              </div>

              <ul class="space-y-2.5">
                @for (barber of s.barbers; track barber.barberId) {
                  <li>
                    <button
                      type="button"
                      (click)="selectBarber(barber.barberId)"
                      [attr.aria-pressed]="selectedBarberId() === barber.barberId"
                      class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-card border-2 bg-surface p-4 text-left shadow-card transition"
                      [class.border-pine]="selectedBarberId() === barber.barberId"
                      [class.border-border-subtle]="selectedBarberId() !== barber.barberId"
                    >
                      <div class="flex min-w-0 items-center gap-3.5">
                        <div
                          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine font-display text-sm font-bold text-pine-ink"
                          aria-hidden="true"
                        >
                          {{ initials(barber.displayName) }}
                        </div>
                        <div class="min-w-0">
                          <div class="flex flex-wrap items-center gap-2">
                            <p class="font-display text-base font-bold text-ink">{{ barber.displayName }}</p>
                            @if (barber.isAvailable) {
                              <span class="rounded-pill bg-success-bg px-2 py-0.5 text-xs font-bold text-success-ink">
                                ● Available
                              </span>
                            } @else {
                              <span class="rounded-pill bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-secondary">
                                ○ Off Today
                              </span>
                            }
                          </div>
                          @if (barber.bio) {
                            <p class="mt-0.5 text-xs text-ink-secondary">{{ barber.bio }}</p>
                          }
                        </div>
                      </div>
                      <span
                        class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold"
                        [class.bg-pine]="selectedBarberId() === barber.barberId"
                        [class.border-pine]="selectedBarberId() === barber.barberId"
                        [class.text-white]="selectedBarberId() === barber.barberId"
                        [class.border-border-control]="selectedBarberId() !== barber.barberId"
                        aria-hidden="true"
                      >
                        @if (selectedBarberId() === barber.barberId) { ✓ }
                      </span>
                    </button>
                  </li>
                }
              </ul>
            </section>
          }

          <!-- STEP 3: Pick Date & Time -->
          @if (step() === 3) {
            <section class="space-y-5">
              <div>
                <h1 class="font-display text-2xl font-bold text-ink">Pick Date &amp; Time</h1>
                <p class="mt-1 text-sm text-ink-secondary">
                  All times shown in <strong>MYT (Kuala Lumpur)</strong> for {{ selectedBarberName() }}.
                </p>
              </div>

              <!-- 7-Day Date Strip -->
              <div class="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Select date">
                @for (d of dateOptions; track d.iso) {
                  <button
                    type="button"
                    (click)="selectDate(d.iso)"
                    [attr.aria-pressed]="selectedDate() === d.iso"
                    class="flex min-w-17 shrink-0 cursor-pointer flex-col items-center rounded-control border px-3 py-2.5 text-center transition"
                    [class.bg-pine]="selectedDate() === d.iso"
                    [class.border-pine]="selectedDate() === d.iso"
                    [class.text-pine-ink]="selectedDate() === d.iso"
                    [class.bg-surface]="selectedDate() !== d.iso"
                    [class.border-border-subtle]="selectedDate() !== d.iso"
                    [class.text-ink]="selectedDate() !== d.iso"
                  >
                    <span class="text-xs font-medium opacity-80">{{ d.weekday }}</span>
                    <span class="gs-money mt-0.5 text-lg font-bold">{{ d.dayNum }}</span>
                    <span class="text-[11px] opacity-75">{{ d.month }}</span>
                  </button>
                }
              </div>

              <!-- Slots Grid -->
              @if (loadingSlots()) {
                <div class="rounded-card border border-border-subtle bg-surface p-8 text-center text-sm text-ink-secondary">
                  Checking available time slots...
                </div>
              } @else if (slotError()) {
                <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-4 text-sm font-medium text-danger-ink">
                  {{ slotError() }}
                </div>
              } @else if (availability(); as avail) {
                @if (avail.slots.length === 0) {
                  <div class="rounded-card border border-border-subtle bg-surface p-6 text-center text-sm text-ink-secondary">
                    No open slots remaining on {{ selectedDate() }}. Try picking tomorrow!
                  </div>
                } @else {
                  <div class="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    @for (slot of avail.slots; track slot.startTime) {
                      <button
                        type="button"
                        [disabled]="!slot.available"
                        (click)="selectedSlot.set(slot)"
                        [attr.aria-pressed]="selectedSlot()?.startTime === slot.startTime"
                        class="gs-money min-h-12 rounded-control border text-sm font-bold transition"
                        [class.cursor-pointer]="slot.available"
                        [class.cursor-not-allowed]="!slot.available"
                        [class.opacity-40]="!slot.available"
                        [class.line-through]="!slot.available"
                        [class.bg-pine]="selectedSlot()?.startTime === slot.startTime"
                        [class.border-pine]="selectedSlot()?.startTime === slot.startTime"
                        [class.text-pine-ink]="selectedSlot()?.startTime === slot.startTime"
                        [class.bg-surface]="selectedSlot()?.startTime !== slot.startTime"
                        [class.border-border-subtle]="selectedSlot()?.startTime !== slot.startTime"
                        [class.text-ink]="selectedSlot()?.startTime !== slot.startTime"
                      >
                        {{ slot.label }}
                      </button>
                    }
                  </div>
                }
              }
            </section>
          }

          <!-- STEP 4: Customer Details -->
          @if (step() === 4) {
            <section class="space-y-5">
              <div>
                <h1 class="font-display text-2xl font-bold text-ink">Your Details</h1>
                <p class="mt-1 text-sm text-ink-secondary">
                  No account needed. Pay at the counter with Cash or DuitNow QR.
                </p>
              </div>

              <!-- Booking Summary Card -->
              <div class="rounded-card border border-brass bg-brass-soft p-4 text-sm">
                <p class="text-xs font-bold tracking-wider text-brass-ink uppercase">Appointment Summary</p>
                <p class="mt-1 font-display text-base font-bold text-ink">
                  {{ selectedDate() }} at {{ selectedSlot()?.label }} MYT · {{ selectedBarberName() }}
                </p>
                <p class="mt-1 text-xs text-ink-secondary">
                  {{ selectedServiceNames() }} ({{ totalDuration() }} mins)
                </p>
                <p class="gs-money mt-1.5 text-sm font-extrabold text-brass-ink">
                  Total: RM {{ totalPrice() | number: '1.2-2' }}
                </p>
              </div>

              @if (submitError()) {
                <div
                  role="alert"
                  class="rounded-control border border-danger-ink/20 bg-danger-bg p-3.5 text-sm font-medium text-danger-ink"
                >
                  {{ submitError() }}
                </div>
              }

              <form (ngSubmit)="submitBooking()" #detailsForm="ngForm" class="space-y-4 rounded-card border border-border-subtle bg-surface p-5 shadow-card">
                <div>
                  <label for="customerName" class="block text-sm font-semibold text-ink">
                    Full Name <span class="text-danger-ink">*</span>
                  </label>
                  <input
                    id="customerName"
                    name="customerName"
                    type="text"
                    required
                    maxlength="150"
                    [(ngModel)]="customerName"
                    placeholder="e.g. Ahmad Danish"
                    class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>

                <div>
                  <label for="phoneNumber" class="block text-sm font-semibold text-ink">
                    Malaysian Mobile Number <span class="text-danger-ink">*</span>
                  </label>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    required
                    maxlength="20"
                    [(ngModel)]="phoneNumber"
                    placeholder="e.g. 012-345 6789"
                    class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                  />
                  <p class="mt-1 text-xs text-ink-muted">
                    Used to verify your booking if you confirm or cancel later.
                  </p>
                </div>

                <div>
                  <label for="email" class="block text-sm font-semibold text-ink">
                    Email <span class="text-xs font-normal text-ink-muted">(optional, for reminders)</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    maxlength="255"
                    [(ngModel)]="email"
                    placeholder="e.g. danish@example.com"
                    class="mt-1.5 w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>
              </form>
            </section>
          }
        }
      </div>

      <!-- Sticky Mobile Bottom Summary Bar -->
      @if (shop()) {
        <div class="gs-bottom-bar fixed inset-x-0 bottom-0 border-t border-border-subtle bg-surface/95 pt-3 shadow-modal backdrop-blur-xs">
          <div class="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="gs-money text-base font-extrabold whitespace-nowrap text-brass-ink">
                RM {{ totalPrice() | number: '1.2-2' }}
              </p>
              <p class="gs-money truncate text-xs text-ink-secondary">
                {{ selectedServiceIds().length }} service(s) • {{ totalDuration() }} mins
              </p>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              @if (step() > 1) {
                <button
                  type="button"
                  (click)="prevStep()"
                  class="min-h-12 cursor-pointer rounded-control border border-border-control bg-surface px-4 text-sm font-bold text-ink transition hover:bg-surface-muted"
                >
                  Back
                </button>
              }

              @if (step() < 4) {
                <button
                  type="button"
                  [disabled]="!canProceed()"
                  (click)="nextStep()"
                  class="min-h-12 cursor-pointer rounded-control bg-pine px-5 text-sm font-bold text-pine-ink transition hover:bg-pine-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Continue →
                </button>
              } @else {
                <button
                  type="button"
                  [disabled]="submitting() || !customerName.trim() || !phoneNumber.trim()"
                  (click)="submitBooking()"
                  class="min-h-12 cursor-pointer rounded-control bg-pine px-5 text-sm font-bold text-pine-ink transition hover:bg-pine-hover disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {{ submitting() ? 'Booking...' : 'Confirm Booking' }}
                </button>
              }
            </div>
          </div>
        </div>
      }
    </main>
  `,
})
export class BookingPage implements OnInit {
    private readonly shopService = inject(ShopService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly slug = 'kedai-gunting-ali';

    protected readonly shop = signal<ShopPublicResponse | null>(null);
    protected readonly loadingShop = signal(true);
    protected readonly shopError = signal<string | null>(null);

    protected readonly step = signal(1);
    protected readonly selectedServiceIds = signal<string[]>([]);
    protected readonly selectedBarberId = signal<string | null>(null);
    protected readonly dateOptions: DateOption[] = this.buildNext7Days();
    protected readonly selectedDate = signal(this.dateOptions[0].iso);

    protected readonly availability = signal<AvailabilityResponse | null>(null);
    protected readonly loadingSlots = signal(false);
    protected readonly slotError = signal<string | null>(null);
    protected readonly selectedSlot = signal<TimeSlot | null>(null);

    protected customerName = '';
    protected phoneNumber = '';
    protected email = '';
    protected readonly submitting = signal(false);
    protected readonly submitError = signal<string | null>(null);

    protected readonly selectedServices = computed(() => {
        const s = this.shop();
        if (!s) return [];
        const ids = new Set(this.selectedServiceIds());
        return s.services.filter((item) => ids.has(item.serviceId));
    });

    protected readonly totalDuration = computed(() =>
        this.selectedServices().reduce((sum, item) => sum + item.durationMinutes, 0)
    );

    protected readonly totalPrice = computed(() =>
        this.selectedServices().reduce((sum, item) => sum + item.price, 0)
    );

    protected readonly selectedServiceNames = computed(() =>
        this.selectedServices()
            .map((item) => item.name)
            .join(' + ')
    );

    protected readonly selectedBarberName = computed(() => {
        const s = this.shop();
        const id = this.selectedBarberId();
        return s?.barbers.find((b) => b.barberId === id)?.displayName ?? 'Barber';
    });

    protected readonly canProceed = computed(() => {
        if (this.step() === 1) return this.selectedServiceIds().length > 0;
        if (this.step() === 2) return this.selectedBarberId() !== null;
        if (this.step() === 3) return this.selectedSlot() !== null;
        return false;
    });

    ngOnInit(): void {
        const preServiceId = this.route.snapshot.queryParamMap.get('serviceId');
        const preBarberId = this.route.snapshot.queryParamMap.get('barberId');

        this.shopService.getShopBySlug(this.slug).subscribe({
            next: (data) => {
                this.shop.set(data);
                if (preServiceId && data.services.some((s) => s.serviceId === preServiceId)) {
                    this.selectedServiceIds.set([preServiceId]);
                }
                if (preBarberId && data.barbers.some((b) => b.barberId === preBarberId)) {
                    this.selectedBarberId.set(preBarberId);
                }
                this.loadingShop.set(false);
            },
            error: () => {
                this.shopError.set('Could not load barbershop data. Is the backend running?');
                this.loadingShop.set(false);
            },
        });
    }

    protected isServiceSelected(id: string): boolean {
        return this.selectedServiceIds().includes(id);
    }

    protected toggleService(id: string): void {
        const current = this.selectedServiceIds();
        this.selectedServiceIds.set(
            current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
        );
        this.selectedSlot.set(null);
    }

    protected selectBarber(id: string): void {
        this.selectedBarberId.set(id);
        this.selectedSlot.set(null);
    }

    protected selectDate(iso: string): void {
        this.selectedDate.set(iso);
        this.selectedSlot.set(null);
        this.loadAvailability();
    }

    protected nextStep(): void {
        if (!this.canProceed()) return;
        const next = this.step() + 1;
        this.step.set(next);
        if (next === 3) {
            this.loadAvailability();
        }
    }

    protected prevStep(): void {
        this.submitError.set(null);
        this.step.update((s) => Math.max(1, s - 1));
    }

    protected loadAvailability(): void {
        const barberId = this.selectedBarberId();
        const serviceIds = this.selectedServiceIds();
        if (!barberId || serviceIds.length === 0) return;

        this.loadingSlots.set(true);
        this.slotError.set(null);
        this.shopService.getAvailability(this.slug, barberId, serviceIds, this.selectedDate()).subscribe({
            next: (res) => {
                this.availability.set(res);
                this.loadingSlots.set(false);
            },
            error: (err) => {
                this.slotError.set(err?.error?.message || 'Could not load available slots.');
                this.loadingSlots.set(false);
            },
        });
    }

    protected submitBooking(): void {
        const barberId = this.selectedBarberId();
        const slot = this.selectedSlot();
        if (!barberId || !slot || this.submitting()) return;

        this.submitting.set(true);
        this.submitError.set(null);

        this.shopService
            .createBooking(this.slug, {
                barberId,
                serviceIds: this.selectedServiceIds(),
                startTime: slot.startTime,
                customerName: this.customerName.trim(),
                phoneNumber: this.phoneNumber.trim(),
                email: this.email.trim() || null,
            })
            .subscribe({
                next: (booking) => {
                    this.submitting.set(false);
                    localStorage.setItem('gs_last_booking_code', booking.bookingCode);
                    this.router.navigate(['/booking', booking.bookingCode]);
                },
                error: (err) => {
                    this.submitting.set(false);
                    this.submitError.set(
                        err?.error?.message || 'Could not complete booking. Please check your details and try again.'
                    );
                },
            });
    }

    protected initials(name: string): string {
        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('');
    }

    private buildNext7Days(): DateOption[] {
        const tz = 'Asia/Kuala_Lumpur';
        const options: DateOption[] = [];
        const now = new Date();
        for (let i = 0; i < 7; i++) {
            const d = new Date(now.getTime() + i * 86_400_000);
            const iso = new Intl.DateTimeFormat('en-CA', {
                timeZone: tz,
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
            }).format(d);
            const weekday = i === 0 ? 'Today' : new Intl.DateTimeFormat('en-MY', { timeZone: tz, weekday: 'short' }).format(d);
            const dayNum = new Intl.DateTimeFormat('en-MY', { timeZone: tz, day: 'numeric' }).format(d);
            const month = new Intl.DateTimeFormat('en-MY', { timeZone: tz, month: 'short' }).format(d);
            options.push({ iso, weekday, dayNum, month });
        }
        return options;
    }
}