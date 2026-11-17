import { Routes } from '@angular/router';
import { sesionGuard } from './guards/sesion.guard';
import { invitadoGuard } from './guards/invitado.guard';

export const routes: Routes = [
  // La app arranca validando la sesión guardada
  { path: '', pathMatch: 'full', redirectTo: 'cargando' },
  {
    path: 'cargando',
    loadComponent: () => import('./pages/cargando/cargando').then((archivo) => archivo.Cargando),
  },
  {
    // Solo sin sesión
    path: 'auth',
    canActivate: [invitadoGuard],
    loadChildren: () => import('./pages/auth/auth.routes'),
  },
  {
    // Solo con sesión. Contenedor con la barra de navegación; sus pantallas se dibujan en su propio router-outlet
    path: '',
    canActivate: [sesionGuard],
    loadComponent: () => import('./pages/principal/principal').then((archivo) => archivo.Principal),
    loadChildren: () => import('./pages/principal/principal.routes'),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/no-encontrada/no-encontrada').then((archivo) => archivo.NoEncontrada),
  },
];
