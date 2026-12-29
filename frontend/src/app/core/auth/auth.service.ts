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
const TOKEN_EXP_KEY = 'gs_access_token_exp';
const USER_KEY = 'gs_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = 'http://localhost:8080/api/v1/auth';
    private readonly tokenSignal = signal<string | null>(this.loadValidToken());
    readonly currentUser = signal<UserSummary | null>(this.tokenSignal() ? this.loadStoredUser() : null);
    readonly isAuthenticated = computed(() => this.currentUser() !== null && this.tokenSignal() !== null);

    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
            tap((res) => {
                const expiresAtMs = Date.now() + res.expiresInSeconds * 1000;
                localStorage.setItem(TOKEN_KEY, res.accessToken);
                localStorage.setItem(TOKEN_EXP_KEY, String(expiresAtMs));
                localStorage.setItem(USER_KEY, JSON.stringify(res.user));
                this.tokenSignal.set(res.accessToken);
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
        const token = this.loadValidToken();
        if (!token && this.tokenSignal() !== null) {
            this.logout();
        }
        return token;
    }

    logout(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_EXP_KEY);
        localStorage.removeItem(USER_KEY);
        this.tokenSignal.set(null);
        this.currentUser.set(null);
    }

    private loadValidToken(): string | null {
        const token = localStorage.getItem(TOKEN_KEY);
        const expRaw = localStorage.getItem(TOKEN_EXP_KEY);
        if (!token || !expRaw) {
            return null;
        }
        const expiresAtMs = Number(expRaw);
        if (!Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(TOKEN_EXP_KEY);
            localStorage.removeItem(USER_KEY);
            return null;
        }
        return token;
    }

    private loadStoredUser(): UserSummary | null {
        const raw = localStorage.getItem(USER_KEY);
        if (!raw) return null;
        try {
            return JSON.parse(raw) as UserSummary;
        } catch {
            this.logout();
            return null;
        }
    }
}