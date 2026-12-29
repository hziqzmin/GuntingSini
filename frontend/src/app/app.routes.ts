import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';
import { LoginPage } from './features/auth/login-page';
import { PublicShopPage } from './features/public/public-shop-page';
import { DashboardPage } from './features/staff/dashboard-page';
import { ownerGuard } from './core/auth/role.guard';
import { OwnerServicesPage } from './features/owner/owner-services-page';

export const routes: Routes = [
    { path: '', component: PublicShopPage },
    { path: 'login', component: LoginPage, canActivate: [guestGuard] },
    { path: 'owner/services', component: OwnerServicesPage, canActivate: [authGuard, ownerGuard] },
    { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
    { path: '**', redirectTo: '' },
];
