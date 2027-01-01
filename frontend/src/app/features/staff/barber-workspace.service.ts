import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { JoinQueueRequest, QueueTicketResponse } from '../public/shop.service';

export interface StaffBookingItem {
    bookingId: string;
    bookingCode: string;
    status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
    barberId: string;
    barberName: string;
    customerName: string;
    customerPhone: string | null;
    customerNoShowCount: number;
    startTime: string;
    endTime: string;
    totalDurationMinutes: number;
    totalPrice: number;
    serviceNames: string[];
}

export interface StaffQueueItem {
    queueTicketId: string;
    ticketLabel: string;
    status: 'WAITING' | 'CALLED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | 'CANCELLED';
    source: 'CUSTOMER_QR' | 'BARBER_MANUAL';
    guestName: string;
    customerPhone: string | null;
    barberId: string | null;
    barberName: string;
    totalDurationMinutes: number;
    totalPrice: number;
    serviceNames: string[];
    joinedAt: string;
    calledAt: string | null;
}

export interface BarberScheduleResponse {
    date: string;
    timezone: string;
    bookings: StaffBookingItem[];
    queue: StaffQueueItem[];
}

@Injectable({ providedIn: 'root' })
export class BarberWorkspaceService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/v1/barber';

    getTodaySchedule(onlyMine = false): Observable<BarberScheduleResponse> {
        const params = new HttpParams().set('onlyMine', String(onlyMine));
        return this.http.get<BarberScheduleResponse>(`${this.baseUrl}/schedule/today`, { params });
    }

    addManualWalkIn(payload: JoinQueueRequest): Observable<QueueTicketResponse> {
        return this.http.post<QueueTicketResponse>(`${this.baseUrl}/queue`, payload);
    }

    queueAction(
        ticketId: string,
        action: 'call' | 'start' | 'complete' | 'skip' | 'cancel'
    ): Observable<StaffQueueItem> {
        return this.http.patch<StaffQueueItem>(`${this.baseUrl}/queue/${ticketId}/${action}`, {});
    }

    bookingAction(
        bookingId: string,
        action: 'start' | 'complete' | 'cancel' | 'no-show'
    ): Observable<StaffBookingItem> {
        return this.http.patch<StaffBookingItem>(`${this.baseUrl}/bookings/${bookingId}/${action}`, {});
    }
}