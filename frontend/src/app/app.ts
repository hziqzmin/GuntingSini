import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ShopPublicResponse, ShopService } from './features/public/shop.service';

@Component({
  selector: 'app-root',
  imports: [DecimalPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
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