// Handles login, logout, token storage & Signals
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface UserSummary {
    userId: string;
    shopId: string;
    barberId: string | null;
    fullName: string;
    email: string;
    role: 'OWNER' | 'BARBER';
}

export interface LoginResponse {
    accessToken: string;
    expiresInSeconds: number;
    user: UserSummary;
}

const TOKEN_KEY = 'gs_access_token';
const USER_KEY = 'gs_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/v1/auth';

    readonly currentUser = signal<UserSummary | null>(this.loadStoredUser());
    readonly isAuthenticated = computed(() => this.currentUser() !== null && this.getToken() !== null);

    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
            tap((res) => {
                localStorage.setItem(TOKEN_KEY, res.accessToken);
                localStorage.setItem(USER_KEY, JSON.stringify(res.user));
                this.currentUser.set(res.user);
            })
        );
    }

    fetchMe(): Observable<UserSummary> {
        return this.http.get<UserSummary>(`${this.apiUrl}/me`).pipe(
            tap((user) => {
                localStorage.setItem(USER_KEY, JSON.stringify(user));
                this.currentUser.set(user);
            })
        );
    }

    getToken(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    }

    logout(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        this.currentUser.set(null);
    }

    private loadStoredUser(): UserSummary | null {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? (JSON.parse(raw) as UserSummary) : null;
    }
}