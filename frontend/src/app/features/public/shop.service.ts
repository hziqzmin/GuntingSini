import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface ServiceItem {
    serviceId: string;
    name: string;
    category: string;
    description: string | null;
    price: number;
    durationMinutes: number;
    imageUrl: string | null;
}

export interface ShopPublicResponse {
    shopId: string;
    slug: string;
    name: string;
    address: string;
    phone: string;
    email: string | null;
    openingTime: string;
    closingTime: string;
    timezone: string;
    services: ServiceItem[];
}

@Injectable({ providedIn: 'root' })
export class ShopService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/v1/public/shops';

    getShopBySlug(slug: string): Observable<ShopPublicResponse> {
        return this.http.get<ShopPublicResponse>(`${this.apiUrl}/${slug}`);
    }
}