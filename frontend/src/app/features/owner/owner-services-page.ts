import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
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
    <div class="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <!-- Heritage Pine Sidebar (matches Prototype Screen 4) -->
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
              class="flex min-h-10 shrink-0 items-center gap-2.5 rounded-control px-3 text-xs font-semibold whitespace-nowrap text-sidebar-ink transition hover:bg-white/10"
            >
              Overview
            </a>
            <a
              routerLink="/owner/services"
              aria-current="page"
              class="flex min-h-10 shrink-0 items-center gap-2.5 rounded-control bg-brass-highlight/20 px-3 text-xs font-semibold whitespace-nowrap text-brass-highlight"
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

        <button
          type="button"
          (click)="onLogout()"
          class="hidden min-h-10 w-full cursor-pointer rounded-control border border-white/25 px-3 text-left text-xs font-semibold text-sidebar-ink hover:bg-white/10 lg:block"
        >
          Sign out
        </button>
      </aside>

      <!-- Main Content -->
      <main class="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div class="mx-auto max-w-5xl">
          <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 class="font-display text-2xl font-bold text-ink sm:text-3xl">Services Catalog</h1>
              <p class="mt-1 text-xs text-ink-secondary sm:text-sm">
                Changes appear immediately on your public booking page.
              </p>
            </div>
            <button
              type="button"
              (click)="openCreate()"
              class="min-h-12 w-full cursor-pointer rounded-control bg-pine px-5 text-sm font-bold text-pine-ink transition hover:bg-pine-hover sm:w-auto"
            >
              + Add Service
            </button>
          </header>

          @if (error()) {
            <div role="alert" class="mb-5 rounded-control border border-danger-ink/20 bg-danger-bg px-4 py-3 text-sm font-medium text-danger-ink">
              {{ error() }}
            </div>
          }

          @if (loading()) {
            <p class="py-12 text-center text-ink-secondary">Loading services...</p>
          } @else {
            <div class="gs-table-wrap rounded-card sm:border sm:border-border-subtle sm:bg-surface sm:shadow-card">
              <table class="gs-resp-table w-full border-collapse text-left text-sm">
                <thead class="border-b border-border-subtle bg-surface-muted text-xs font-semibold tracking-wide text-ink-secondary uppercase">
                  <tr>
                    <th scope="col" class="px-5 py-3.5">Service</th>
                    <th scope="col" class="px-3 py-3.5">Category</th>
                    <th scope="col" class="px-3 py-3.5 whitespace-nowrap">Duration</th>
                    <th scope="col" class="px-3 py-3.5 text-right whitespace-nowrap">Price</th>
                    <th scope="col" class="px-3 py-3.5">Status</th>
                    <th scope="col" class="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border-subtle">
                  @for (service of services(); track service.serviceId) {
                    <tr [class.opacity-65]="!service.isActive">
                      <th scope="row" class="px-5 py-4 font-normal">
                        <p class="font-display text-base font-bold text-ink">{{ service.name }}</p>
                        @if (service.description) {
                          <p class="mt-0.5 text-xs text-ink-secondary">{{ service.description }}</p>
                        }
                      </th>
                      <td data-label="Category" class="px-3 py-4 whitespace-nowrap">
                        <span class="rounded-pill bg-brass-soft px-2.5 py-0.5 font-mono text-xs font-bold text-brass-ink">
                          {{ service.category }}
                        </span>
                      </td>
                      <td data-label="Duration" class="gs-money px-3 py-4 text-xs whitespace-nowrap text-ink-secondary">
                        {{ service.durationMinutes }} mins
                      </td>
                      <td data-label="Price" class="gs-money px-3 py-4 text-right font-bold whitespace-nowrap text-brass-ink">
                        RM {{ service.price | number: '1.2-2' }}
                      </td>
                      <td data-label="Status" class="px-3 py-4 whitespace-nowrap">
                        @if (service.isActive) {
                          <span class="inline-flex items-center gap-1 rounded-pill bg-success-bg px-2.5 py-0.5 text-xs font-bold text-success-ink">
                            <span aria-hidden="true">●</span> Active
                          </span>
                        } @else {
                          <span class="inline-flex items-center gap-1 rounded-pill bg-danger-bg px-2.5 py-0.5 text-xs font-bold text-danger-ink">
                            <span aria-hidden="true">✕</span> Inactive
                          </span>
                        }
                      </td>
                      <td data-label="Actions" class="px-5 py-4 text-right whitespace-nowrap">
                        <div class="inline-flex gap-2">
                          <button
                            type="button"
                            (click)="openEdit(service)"
                            class="min-h-10 cursor-pointer rounded-control border border-border-control bg-surface px-3.5 text-xs font-semibold text-ink hover:bg-surface-muted"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            (click)="toggleActive(service)"
                            class="min-h-10 cursor-pointer rounded-control border bg-surface px-3.5 text-xs font-semibold hover:bg-surface-muted"
                            [class.border-danger-ink/40]="service.isActive"
                            [class.text-danger-ink]="service.isActive"
                            [class.border-success-ink/40]="!service.isActive"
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

      <!-- Native <dialog> Modal -->
      <dialog
        #serviceDialog
        aria-labelledby="service-dialog-title"
        (close)="onDialogClose()"
        (click)="onBackdropClick($event)"
        class="m-auto w-[calc(100%-2rem)] max-w-lg bg-transparent p-0"
      >
        <div class="rounded-card border border-border-subtle bg-surface p-6 shadow-modal">
          <h2 id="service-dialog-title" class="font-display text-2xl font-bold text-ink">
            {{ editingId() ? 'Edit Service' : 'Add Service' }}
          </h2>

          @if (formError()) {
            <div role="alert" class="mt-4 rounded-control bg-danger-bg px-3.5 py-2.5 text-sm font-medium text-danger-ink">
              {{ formError() }}
            </div>
          }

          <form (ngSubmit)="saveService()" class="mt-5 space-y-4">
            <div>
              <label class="mb-1 block text-sm font-semibold text-ink" for="svc-name">Service Name *</label>
              <input
                id="svc-name"
                name="name"
                type="text"
                required
                [(ngModel)]="form.name"
                placeholder="e.g. Executive Taper"
                class="min-h-12 w-full rounded-control border-[1.5px] border-border-control bg-surface px-3.5 text-ink"
              />
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="mb-1 block text-sm font-semibold text-ink" for="svc-cat">Category</label>
                <select
                  id="svc-cat"
                  name="category"
                  [(ngModel)]="form.category"
                  class="min-h-12 w-full rounded-control border-[1.5px] border-border-control bg-surface px-3 text-ink"
                >
                  <option value="HAIRCUT">HAIRCUT</option>
                  <option value="BEARD">BEARD</option>
                  <option value="WASH">WASH</option>
                  <option value="COMBO">COMBO</option>
                </select>
              </div>

              <div>
                <label class="mb-1 block text-sm font-semibold text-ink" for="svc-price">Price (RM) *</label>
                <input
                  id="svc-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  [(ngModel)]="form.price"
                  class="gs-money min-h-12 w-full rounded-control border-[1.5px] border-border-control bg-surface px-3 text-ink"
                />
              </div>

              <div>
                <label class="mb-1 block text-sm font-semibold text-ink" for="svc-dur">Minutes *</label>
                <input
                  id="svc-dur"
                  name="durationMinutes"
                  type="number"
                  min="5"
                  max="480"
                  required
                  [(ngModel)]="form.durationMinutes"
                  class="gs-money min-h-12 w-full rounded-control border-[1.5px] border-border-control bg-surface px-3 text-ink"
                />
              </div>
            </div>

            <div>
              <label class="mb-1 block text-sm font-semibold text-ink" for="svc-desc">Description</label>
              <textarea
                id="svc-desc"
                name="description"
                rows="2"
                [(ngModel)]="form.description"
                placeholder="Optional short description shown to customers"
                class="w-full rounded-control border-[1.5px] border-border-control bg-surface px-3.5 py-2.5 text-ink"
              ></textarea>
            </div>

            <div class="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                (click)="closeModal()"
                class="min-h-11 cursor-pointer rounded-control border border-border-control bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="saving()"
                class="min-h-11 cursor-pointer rounded-control bg-pine px-5 text-sm font-bold text-pine-ink hover:bg-pine-hover disabled:opacity-60"
              >
                {{ saving() ? 'Saving...' : 'Save Service' }}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  `,
})
export class OwnerServicesPage implements OnInit {
  private readonly api = inject(OwnerServicesService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly serviceDialog = viewChild.required<ElementRef<HTMLDialogElement>>('serviceDialog');

  protected readonly services = signal<OwnerServiceItem[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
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
    this.serviceDialog().nativeElement.showModal();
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
    this.serviceDialog().nativeElement.showModal();
  }

  closeModal(): void {
    this.serviceDialog().nativeElement.close();
  }

  onDialogClose(): void {
    this.serviceDialog().nativeElement.returnValue = '';
  }

  onBackdropClick(event: MouseEvent): void {
    const dialog = this.serviceDialog().nativeElement;
    if (event.target === dialog) {
      dialog.close();
    }
  }

  saveService(): void {
    this.saving.set(true);
    this.formError.set(null);

    const id = this.editingId();
    const request$ = id ? this.api.update(id, this.form) : this.api.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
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