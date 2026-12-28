import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import {
    OwnerServiceItem,
    OwnerServicesService,
    ServiceFormPayload,
} from './owner-services.service';

@Component({
    selector: 'app-owner-services-page',
    imports: [DecimalPipe, FormsModule, RouterLink],
    template: `
    <div class="flex min-h-screen flex-col bg-canvas md:flex-row">
      <!-- Heritage Pine Owner Sidebar -->
      <aside class="w-full shrink-0 bg-sidebar px-5 py-6 text-sidebar-ink md:w-64">
        <p class="font-mono text-xs font-bold tracking-widest text-brass-highlight uppercase">
          GuntingSini
        </p>
        <p class="mt-1 font-display text-xl font-bold">Owner Panel</p>

        <nav class="mt-6 flex gap-2 md:flex-col">
          <a
            routerLink="/dashboard"
            class="rounded-control px-3 py-2 text-sm font-medium text-sidebar-muted transition hover:bg-white/10 hover:text-sidebar-ink"
          >
            Dashboard
          </a>
          <a
            routerLink="/owner/services"
            class="rounded-control bg-white/15 px-3 py-2 text-sm font-semibold text-sidebar-ink"
          >
            Services Catalog
          </a>
          <a
            routerLink="/"
            class="rounded-control px-3 py-2 text-sm font-medium text-sidebar-muted transition hover:bg-white/10 hover:text-sidebar-ink"
          >
            View Public Shop
          </a>
        </nav>

        <button
          type="button"
          (click)="onLogout()"
          class="mt-6 w-full cursor-pointer rounded-control border border-white/25 px-3 py-2 text-left text-sm font-medium text-sidebar-ink transition hover:bg-white/10 md:mt-10"
        >
          Sign out
        </button>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 px-4 py-8 md:px-8">
        <div class="mx-auto max-w-5xl">
          <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 class="font-display text-3xl font-bold text-ink">Services Catalog</h1>
              <p class="mt-1 text-sm text-ink-secondary">
                Changes appear immediately on your public booking page.
              </p>
            </div>
            <button
              type="button"
              (click)="openCreate()"
              class="cursor-pointer rounded-control bg-pine px-4 py-2.5 text-sm font-semibold text-pine-ink transition hover:bg-pine-hover"
            >
              + Add Service
            </button>
          </header>

          @if (error()) {
            <div class="mb-5 rounded-control border border-danger-ink/20 bg-danger-bg px-4 py-3 text-sm font-medium text-danger-ink">
              {{ error() }}
            </div>
          }

          @if (loading()) {
            <p class="py-12 text-center text-ink-secondary">Loading services...</p>
          } @else {
            <div class="overflow-x-auto rounded-card border border-border-subtle bg-surface shadow-card">
              <table class="w-full min-w-160 border-collapse text-left text-sm">
                <thead class="border-b border-border-subtle bg-surface-muted text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                  <tr>
                    <th class="px-5 py-3.5">Service</th>
                    <th class="px-4 py-3.5">Category</th>
                    <th class="px-4 py-3.5">Duration</th>
                    <th class="px-4 py-3.5 text-right">Price</th>
                    <th class="px-4 py-3.5">Status</th>
                    <th class="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-subtle">
                  @for (service of services(); track service.serviceId) {
                    <tr [class.opacity-60]="!service.isActive">
                      <td class="px-5 py-4">
                        <p class="font-semibold text-ink">{{ service.name }}</p>
                        @if (service.description) {
                          <p class="mt-0.5 text-xs text-ink-secondary">{{ service.description }}</p>
                        }
                      </td>
                      <td class="px-4 py-4">
                        <span class="rounded-pill bg-brass-soft px-2.5 py-0.5 font-mono text-xs font-bold text-brass-ink">
                          {{ service.category }}
                        </span>
                      </td>
                      <td class="px-4 py-4 font-mono text-xs text-ink-secondary tabular-nums">
                        {{ service.durationMinutes }} mins
                      </td>
                      <td class="px-4 py-4 text-right font-mono font-bold text-ink tabular-nums">
                        RM {{ service.price | number: '1.2-2' }}
                      </td>
                      <td class="px-4 py-4">
                        @if (service.isActive) {
                          <span class="rounded-pill bg-success-bg px-2.5 py-0.5 font-mono text-xs font-bold text-success-ink">
                            ACTIVE
                          </span>
                        } @else {
                          <span class="rounded-pill bg-danger-bg px-2.5 py-0.5 font-mono text-xs font-bold text-danger-ink">
                            INACTIVE
                          </span>
                        }
                      </td>
                      <td class="px-5 py-4 text-right">
                        <div class="inline-flex gap-2">
                          <button
                            type="button"
                            (click)="openEdit(service)"
                            class="cursor-pointer rounded-control border border-border-control px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            (click)="toggleActive(service)"
                            class="cursor-pointer rounded-control border border-border-subtle px-3 py-1.5 text-xs font-medium hover:bg-surface-muted"
                            [class.text-danger-ink]="service.isActive"
                            [class.text-success-ink]="!service.isActive"
                          >
                            {{ service.isActive ? 'Deactivate' : 'Restore' }}
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="px-5 py-10 text-center text-ink-secondary">
                        No services yet. Click "+ Add Service" to create your first one.
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </main>

      <!-- Add / Edit Service Modal -->
      @if (modalOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div class="w-full max-w-lg rounded-card border border-border-subtle bg-surface p-6 shadow-modal">
            <h2 class="font-display text-2xl font-bold text-ink">
              {{ editingId() ? 'Edit Service' : 'Add Service' }}
            </h2>

            @if (formError()) {
              <div class="mt-4 rounded-control bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger-ink">
                {{ formError() }}
              </div>
            }

            <form (ngSubmit)="saveService()" class="mt-5 space-y-4">
              <div>
                <label class="mb-1 block text-sm font-medium text-ink" for="svc-name">Name</label>
                <input
                  id="svc-name"
                  name="name"
                  type="text"
                  required
                  [(ngModel)]="form.name"
                  placeholder="e.g. Executive Taper"
                  class="w-full rounded-control border border-border-control bg-surface px-3 py-2 text-ink"
                />
              </div>

              <div class="grid gap-4 sm:grid-cols-3">
                <div>
                  <label class="mb-1 block text-sm font-medium text-ink" for="svc-cat">Category</label>
                  <select
                    id="svc-cat"
                    name="category"
                    [(ngModel)]="form.category"
                    class="w-full rounded-control border border-border-control bg-surface px-3 py-2 text-ink"
                  >
                    <option value="HAIRCUT">HAIRCUT</option>
                    <option value="BEARD">BEARD</option>
                    <option value="WASH">WASH</option>
                    <option value="COMBO">COMBO</option>
                  </select>
                </div>

                <div>
                  <label class="mb-1 block text-sm font-medium text-ink" for="svc-price">Price (RM)</label>
                  <input
                    id="svc-price"
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    [(ngModel)]="form.price"
                    class="w-full rounded-control border border-border-control bg-surface px-3 py-2 font-mono text-ink"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-sm font-medium text-ink" for="svc-dur">Minutes</label>
                  <input
                    id="svc-dur"
                    name="durationMinutes"
                    type="number"
                    min="5"
                    max="480"
                    required
                    [(ngModel)]="form.durationMinutes"
                    class="w-full rounded-control border border-border-control bg-surface px-3 py-2 font-mono text-ink"
                  />
                </div>
              </div>

              <div>
                <label class="mb-1 block text-sm font-medium text-ink" for="svc-desc">Description</label>
                <textarea
                  id="svc-desc"
                  name="description"
                  rows="2"
                  [(ngModel)]="form.description"
                  placeholder="Optional short description shown to customers"
                  class="w-full rounded-control border border-border-control bg-surface px-3 py-2 text-ink"
                ></textarea>
              </div>

              <div class="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  (click)="closeModal()"
                  class="cursor-pointer rounded-control border border-border-control px-4 py-2 text-sm font-medium text-ink hover:bg-surface-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="saving()"
                  class="cursor-pointer rounded-control bg-pine px-4 py-2 text-sm font-semibold text-pine-ink hover:bg-pine-hover disabled:opacity-60"
                >
                  {{ saving() ? 'Saving...' : 'Save Service' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class OwnerServicesPage implements OnInit {
    private readonly api = inject(OwnerServicesService);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    protected readonly services = signal<OwnerServiceItem[]>([]);
    protected readonly loading = signal(true);
    protected readonly error = signal<string | null>(null);
    protected readonly modalOpen = signal(false);
    protected readonly editingId = signal<string | null>(null);
    protected readonly saving = signal(false);
    protected readonly formError = signal<string | null>(null);

    form: ServiceFormPayload = this.emptyForm();

    ngOnInit(): void {
        this.loadServices();
    }

    loadServices(): void {
        this.loading.set(true);
        this.error.set(null);
        this.api.listAll().subscribe({
            next: (items) => {
                this.services.set(items);
                this.loading.set(false);
            },
            error: () => {
                this.error.set('Could not load services. Please check your session.');
                this.loading.set(false);
            },
        });
    }

    openCreate(): void {
        this.editingId.set(null);
        this.form = this.emptyForm();
        this.formError.set(null);
        this.modalOpen.set(true);
    }

    openEdit(service: OwnerServiceItem): void {
        this.editingId.set(service.serviceId);
        this.form = {
            name: service.name,
            category: service.category,
            description: service.description,
            price: service.price,
            durationMinutes: service.durationMinutes,
            imageUrl: service.imageUrl,
        };
        this.formError.set(null);
        this.modalOpen.set(true);
    }

    closeModal(): void {
        this.modalOpen.set(false);
    }

    saveService(): void {
        this.saving.set(true);
        this.formError.set(null);

        const id = this.editingId();
        const request$ = id ? this.api.update(id, this.form) : this.api.create(this.form);

        request$.subscribe({
            next: () => {
                this.saving.set(false);
                this.modalOpen.set(false);
                this.loadServices();
            },
            error: () => {
                this.saving.set(false);
                this.formError.set('Please check all fields (price >= 0, duration 5–480 mins).');
            },
        });
    }

    toggleActive(service: OwnerServiceItem): void {
        this.api.setActive(service.serviceId, !service.isActive).subscribe({
            next: () => this.loadServices(),
            error: () => this.error.set('Could not update service status.'),
        });
    }

    onLogout(): void {
        this.auth.logout();
        this.router.navigateByUrl('/login');
    }

    private emptyForm(): ServiceFormPayload {
        return {
            name: '',
            category: 'HAIRCUT',
            description: null,
            price: 25,
            durationMinutes: 30,
            imageUrl: null,
        };
    }
}