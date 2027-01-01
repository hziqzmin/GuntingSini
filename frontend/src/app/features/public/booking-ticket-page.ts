import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingResponse, ShopService } from './shop.service';

@Component({
    selector: 'app-booking-ticket-page',
    imports: [DecimalPipe, FormsModule, RouterLink],
    template: `
    <main class="min-h-screen bg-canvas px-4 py-8 text-ink sm:px-6">
      <div class="mx-auto max-w-lg space-y-5">
        <a routerLink="/" class="inline-flex min-h-10 items-center text-sm font-semibold text-pine hover:underline">
          ← Back to Shop
        </a>

        @if (loading()) {
          <div class="rounded-card border border-border-subtle bg-surface p-8 text-center text-sm text-ink-secondary shadow-card">
            Loading booking ticket...
          </div>
        } @else if (error()) {
          <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-4 text-sm font-medium text-danger-ink">
            {{ error() }}
          </div>
        } @else if (booking(); as b) {
          <section class="overflow-hidden rounded-card border border-border-subtle bg-surface shadow-card">
            <!-- Heritage Pine Ticket Header -->
            <div class="bg-pine px-5 py-5 text-pine-ink">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-semibold tracking-wider text-sidebar-muted uppercase">
                  Booking Reference
                </span>
                <span
                  class="rounded-pill px-2.5 py-0.5 text-xs font-bold"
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
              </div>
              <h1 class="gs-money mt-1.5 text-3xl font-extrabold tracking-wide text-white">
                {{ b.bookingCode }}
              </h1>
              <p class="mt-1 text-sm text-sidebar-ink/90">{{ b.shopName }}</p>
            </div>

            <!-- Ticket Details -->
            <div class="space-y-4 p-5 text-sm">
              <div class="grid grid-cols-2 gap-3 rounded-control bg-canvas p-3.5">
                <div>
                  <p class="text-xs text-ink-muted">Date &amp; Time (MYT)</p>
                  <p class="gs-money mt-0.5 font-bold text-ink">{{ formatLocalDateTime(b.startTime, b.timezone) }}</p>
                </div>
                <div>
                  <p class="text-xs text-ink-muted">Barber</p>
                  <p class="mt-0.5 font-bold text-ink">{{ b.barberName }}</p>
                </div>
                <div>
                  <p class="text-xs text-ink-muted">Customer</p>
                  <p class="mt-0.5 font-semibold text-ink">{{ b.customerName }}</p>
                </div>
                <div>
                  <p class="text-xs text-ink-muted">Phone</p>
                  <p class="gs-money mt-0.5 font-semibold text-ink">{{ b.customerPhone }}</p>
                </div>
              </div>

              <!-- Services Breakdown -->
              <div class="space-y-2 border-t border-border-subtle pt-4">
                <p class="text-xs font-bold tracking-wider text-ink-secondary uppercase">Services</p>
                @for (item of b.services; track item.serviceId) {
                  <div class="flex items-center justify-between gap-2">
                    <span>{{ item.name }} <span class="text-xs text-ink-muted">({{ item.durationMinutes }}m)</span></span>
                    <span class="gs-money font-semibold whitespace-nowrap">RM {{ item.price | number: '1.2-2' }}</span>
                  </div>
                }
                <div class="flex items-center justify-between border-t border-border-subtle pt-2.5 text-base font-extrabold">
                  <span>Pay at Counter</span>
                  <span class="gs-money whitespace-nowrap text-brass-ink">RM {{ b.totalPrice | number: '1.2-2' }}</span>
                </div>
              </div>

              <!-- Calendar + WhatsApp Actions -->
              <div class="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  (click)="downloadIcs(b)"
                  class="min-h-11 cursor-pointer rounded-control border border-pine bg-surface px-3 text-xs font-bold text-ink transition hover:bg-surface-muted"
                >
                  📅 Add to Calendar
                </button>
                <a
                  [href]="whatsappUrl()"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex min-h-11 items-center justify-center rounded-control bg-whatsapp px-3 text-xs font-bold text-white transition hover:opacity-95"
                >
                  💬 WhatsApp Shop
                </a>
              </div>

              <!-- Phone-Verified Confirm / Cancel -->
              @if (b.status === 'PENDING' || b.status === 'CONFIRMED') {
                <div class="space-y-3 border-t border-border-subtle pt-4">
                  <p class="text-xs font-bold tracking-wider text-ink-secondary uppercase">
                    Manage Booking
                  </p>
                  <p class="text-xs text-ink-muted">
                    Enter the mobile number you booked with to confirm attendance or cancel.
                  </p>

                  @if (actionError()) {
                    <div class="rounded-control border border-danger-ink/20 bg-danger-bg p-3 text-xs font-medium text-danger-ink">
                      {{ actionError() }}
                    </div>
                  }
                  @if (actionSuccess()) {
                    <div class="rounded-control bg-success-bg p-3 text-xs font-semibold text-success-ink">
                      {{ actionSuccess() }}
                    </div>
                  }

                  <input
                    type="tel"
                    [(ngModel)]="verifyPhone"
                    placeholder="Your mobile number (e.g. 012-345 6789)"
                    class="w-full rounded-control border border-border-control bg-surface px-3.5 py-2.5 text-sm text-ink"
                  />

                  <div class="flex gap-2.5">
                    @if (b.status === 'PENDING') {
                      <button
                        type="button"
                        [disabled]="busy() || !verifyPhone.trim()"
                        (click)="runAction('confirm')"
                        class="min-h-11 flex-1 cursor-pointer rounded-control bg-pine px-4 text-xs font-bold text-pine-ink transition hover:bg-pine-hover disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        ✓ Confirm I'm Coming
                      </button>
                    }
                    <button
                      type="button"
                      [disabled]="busy() || !verifyPhone.trim()"
                      (click)="runAction('cancel')"
                      class="min-h-11 flex-1 cursor-pointer rounded-control border border-danger-ink/40 bg-danger-bg px-4 text-xs font-bold text-danger-ink transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      ✕ Cancel Booking
                    </button>
                  </div>
                </div>
              }
            </div>
          </section>
        }
      </div>
    </main>
  `,
})
export class BookingTicketPage implements OnInit {
    private readonly route = inject(ActivatedRoute);
    private readonly shopService = inject(ShopService);

    protected readonly booking = signal<BookingResponse | null>(null);
    protected readonly loading = signal(true);
    protected readonly error = signal<string | null>(null);

    protected verifyPhone = '';
    protected readonly busy = signal(false);
    protected readonly actionError = signal<string | null>(null);
    protected readonly actionSuccess = signal<string | null>(null);

    protected readonly whatsappUrl = computed(() => {
        const b = this.booking();
        if (!b) return '#';
        const digits = b.shopPhone.replace(/\D/g, '');
        const when = this.formatLocalDateTime(b.startTime, b.timezone);
        const text = encodeURIComponent(
            `Hi ${b.shopName}, my booking reference is ${b.bookingCode} (${when} with ${b.barberName}).`
        );
        return `https://wa.me/${digits}?text=${text}`;
    });

    ngOnInit(): void {
        const code = this.route.snapshot.paramMap.get('code') ?? '';
        this.shopService.getBooking(code).subscribe({
            next: (data) => {
                this.booking.set(data);
                this.loading.set(false);
            },
            error: () => {
                this.error.set('Booking not found. Please check your booking reference code.');
                this.loading.set(false);
            },
        });
    }

    protected runAction(type: 'confirm' | 'cancel'): void {
        const b = this.booking();
        if (!b || !this.verifyPhone.trim() || this.busy()) return;

        this.busy.set(true);
        this.actionError.set(null);
        this.actionSuccess.set(null);

        const call$ =
            type === 'confirm'
                ? this.shopService.confirmBooking(b.bookingCode, this.verifyPhone.trim())
                : this.shopService.cancelBooking(b.bookingCode, this.verifyPhone.trim());

        call$.subscribe({
            next: (updated) => {
                this.booking.set(updated);
                this.busy.set(false);
                this.actionSuccess.set(
                    type === 'confirm' ? 'Attendance confirmed! See you soon.' : 'Your booking has been cancelled.'
                );
            },
            error: (err) => {
                this.busy.set(false);
                this.actionError.set(err?.error?.message || 'Action failed. Please check your mobile number.');
            },
        });
    }

    protected formatLocalDateTime(iso: string, tz: string): string {
        return new Intl.DateTimeFormat('en-MY', {
            timeZone: tz || 'Asia/Kuala_Lumpur',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        }).format(new Date(iso));
    }

    protected downloadIcs(b: BookingResponse): void {
        const fmt = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
        const summary = `Haircut at ${b.shopName} (${b.barberName})`;
        const description = `Booking ${b.bookingCode} - ${b.services.map((s) => s.name).join(', ')} (RM ${b.totalPrice.toFixed(2)})`;
        const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//GuntingSini//Booking//EN',
            'BEGIN:VEVENT',
            `UID:${b.bookingId}@guntingsini.my`,
            `DTSTAMP:${fmt(new Date().toISOString())}`,
            `DTSTART:${fmt(b.startTime)}`,
            `DTEND:${fmt(b.endTime)}`,
            `SUMMARY:${summary}`,
            `LOCATION:${b.shopAddress}`,
            `DESCRIPTION:${description}`,
            'END:VEVENT',
            'END:VCALENDAR',
        ].join('\r\n');

        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${b.bookingCode}.ics`;
        a.click();
        URL.revokeObjectURL(url);
    }
}