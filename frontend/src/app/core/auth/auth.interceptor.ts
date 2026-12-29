// Attaches Authorization: Bearer <token> ONLY to protected API calls
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

const API_PREFIX = 'http://localhost:8080/api/';
const PUBLIC_PATHS = [
    'http://localhost:8080/api/v1/public/',
    'http://localhost:8080/api/v1/auth/login',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const isApiCall = req.url.startsWith(API_PREFIX);
    const isPublicCall = PUBLIC_PATHS.some((path) => req.url.startsWith(path));

    if (!isApiCall || isPublicCall) {
        return next(req);
    }

    const auth = inject(AuthService);
    const router = inject(Router);
    const token = auth.getToken();

    const authReq = token
        ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : req;

    return next(authReq).pipe(
        catchError((err: HttpErrorResponse) => {
            if (err.status === 401) {
                auth.logout();
                router.navigateByUrl('/login');
            }
            return throwError(() => err);
        })
    );
};