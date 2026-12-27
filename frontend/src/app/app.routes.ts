import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { LoginPage } from './features/auth/login-page';
import { PublicShopPage } from './features/public/public-shop-page';
import { DashboardPage } from './features/staff/dashboard-page';

export const routes: Routes = [
    { path: '', component: PublicShopPage },
    { path: 'login', component: LoginPage },
    { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
    { path: '**', redirectTo: '' },
];
