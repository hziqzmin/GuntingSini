import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';
import { ownerGuard } from './core/auth/role.guard';
import { LoginPage } from './features/auth/login-page';
import { OwnerServicesPage } from './features/owner/owner-services-page';
import { BookingPage } from './features/public/booking-page';
import { BookingTicketPage } from './features/public/booking-ticket-page';
import { PublicShopPage } from './features/public/public-shop-page';
import { DashboardPage } from './features/staff/dashboard-page';
import { QueuePage } from './features/public/queue-page';

export const routes: Routes = [
    { path: '', component: PublicShopPage },
    { path: 'book', component: BookingPage },
    { path: 'booking/:code', component: BookingTicketPage },
    { path: 'login', component: LoginPage, canActivate: [guestGuard] },
    { path: 'owner/services', component: OwnerServicesPage, canActivate: [authGuard, ownerGuard] },
    { path: 'dashboard', component: DashboardPage, canActivate: [authGuard] },
    { path: 'booking/:code', component: BookingTicketPage },
    { path: 'queue', component: QueuePage },
    { path: '**', redirectTo: '' },
];