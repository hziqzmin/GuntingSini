import { HttpClient, HttpParams } from '@angular/common/http';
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

export interface BarberItem {
    barberId: string;
    displayName: string;
    photoUrl: string | null;
    bio: string | null;
    isAvailable: boolean;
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
    barbers: BarberItem[];
}

export interface TimeSlot {
    startTime: string;
    endTime: string;
    label: string;
    available: boolean;
}

export interface AvailabilityResponse {
    date: string;
    timezone: string;
    barberId: string;
    barberName: string;
    totalDurationMinutes: number;
    totalPrice: number;
    slots: TimeSlot[];
}

export interface CreateBookingRequest {
    barberId: string;
    serviceIds: string[];
    startTime: string;
    customerName: string;
    phoneNumber: string;
    email?: string | null;
}

export interface BookingResponse {
    bookingId: string;
    bookingCode: string;
    status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    shopName: string;
    shopAddress: string;
    shopPhone: string;
    timezone: string;
    barberId: string;
    barberName: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    startTime: string;
    endTime: string;
    totalDurationMinutes: number;
    totalPrice: number;
    services: { serviceId: string; name: string; price: number; durationMinutes: number }[];
    confirmedAt: string | null;
    createdAt: string;
}

export interface QueueSummaryResponse {
    shopName: string;
    queueDate: string;
    waitingCount: number;
    estimatedWaitMinutes: number;
    nowServing: string[];
    waitingTickets: { ticketLabel: string; status: string; preferredBarberName: string }[];
}

export interface JoinQueueRequest {
    guestName: string;
    phoneNumber?: string | null;
    barberId?: string | null;
    serviceIds: string[];
}

export interface QueueTicketResponse {
    queueTicketId: string;
    ticketLabel: string;
    queueNumber: number;
    queueDate: string;
    status: 'WAITING' | 'CALLED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'CANCELLED';
    source: 'CUSTOMER_QR' | 'BARBER_MANUAL';
    guestName: string;
    barberId: string | null;
    barberName: string;
    aheadCount: number;
    estimatedWaitMinutes: number;
    totalDurationMinutes: number;
    totalPrice: number;
    services: { serviceId: string; name: string; price: number; durationMinutes: number }[];
    joinedAt: string;
    calledAt: string | null;
}

@Injectable({ providedIn: 'root' })
export class ShopService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/v1/public';

    getShopBySlug(slug: string): Observable<ShopPublicResponse> {
        return this.http.get<ShopPublicResponse>(`${this.baseUrl}/shops/${slug}`);
    }

    getAvailability(
        slug: string,
        barberId: string,
        serviceIds: string[],
        date: string
    ): Observable<AvailabilityResponse> {
        const params = new HttpParams()
            .set('barberId', barberId)
            .set('serviceIds', serviceIds.join(','))
            .set('date', date);
        return this.http.get<AvailabilityResponse>(`${this.baseUrl}/shops/${slug}/availability`, { params });
    }

    createBooking(slug: string, payload: CreateBookingRequest): Observable<BookingResponse> {
        return this.http.post<BookingResponse>(`${this.baseUrl}/shops/${slug}/bookings`, payload);
    }

    getBooking(code: string): Observable<BookingResponse> {
        return this.http.get<BookingResponse>(`${this.baseUrl}/bookings/${encodeURIComponent(code)}`);
    }

    confirmBooking(code: string, phoneNumber: string): Observable<BookingResponse> {
        return this.http.patch<BookingResponse>(
            `${this.baseUrl}/bookings/${encodeURIComponent(code)}/confirm`,
            { phoneNumber }
        );
    }

    cancelBooking(code: string, phoneNumber: string): Observable<BookingResponse> {
        return this.http.patch<BookingResponse>(
            `${this.baseUrl}/bookings/${encodeURIComponent(code)}/cancel`,
            { phoneNumber }
        );
    }

    getQueueSummary(slug: string): Observable<QueueSummaryResponse> {
        return this.http.get<QueueSummaryResponse>(`${this.baseUrl}/shops/${slug}/queue`);
    }

    joinQueue(slug: string, payload: JoinQueueRequest): Observable<QueueTicketResponse> {
        return this.http.post<QueueTicketResponse>(`${this.baseUrl}/shops/${slug}/queue`, payload);
    }

    getQueueTicket(ticketId: string): Observable<QueueTicketResponse> {
        return this.http.get<QueueTicketResponse>(`${this.baseUrl}/queue/${ticketId}`);
    }
}