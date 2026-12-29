import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface OwnerServiceItem {
    serviceId: string;
    name: string;
    category: string;
    description: string | null;
    price: number;
    durationMinutes: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt: string;
}

export interface ServiceFormPayload {
    name: string;
    category: string;
    description: string | null;
    price: number;
    durationMinutes: number;
    imageUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class OwnerServicesService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/v1/owner/services';

    listAll(): Observable<OwnerServiceItem[]> {
        return this.http.get<OwnerServiceItem[]>(this.apiUrl);
    }

    create(payload: ServiceFormPayload): Observable<OwnerServiceItem> {
        return this.http.post<OwnerServiceItem>(this.apiUrl, payload);
    }

    update(serviceId: string, payload: ServiceFormPayload): Observable<OwnerServiceItem> {
        return this.http.put<OwnerServiceItem>(`${this.apiUrl}/${serviceId}`, payload);
    }

    setActive(serviceId: string, active: boolean): Observable<OwnerServiceItem> {
        return this.http.patch<OwnerServiceItem>(`${this.apiUrl}/${serviceId}/status`, { active });
    }
}