import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './auth/auth.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'auth',
        pathMatch: 'full'
    },
    {
        path: 'auth',
        canActivate: [guestGuard],
        loadChildren: () => import('./auth/routes/auth.routes').then(m => m.AUTH_ROUTES),
    },
    {
        path: 'tickets',
        canActivate: [authGuard],
        loadComponent: () => import('./tickets/tickets').then(m => m.Tickets),
    }
];
