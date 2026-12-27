// Automatically attaches Authorization: Bearer <token> to API calls
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const token = inject(AuthService).getToken();
    if (token && req.url.startsWith('http://localhost:8080/api/')) {
        return next(
            req.clone({
                setHeaders: { Authorization: `Bearer ${token}` },
            })
        );
    }
    return next(req);
};