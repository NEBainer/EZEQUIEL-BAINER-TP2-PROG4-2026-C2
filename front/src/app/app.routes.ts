import { Routes } from '@angular/router';

export const routes: Routes = [
  // Por ahora la app arranca en el login (en el sprint 2 pasa a la pantalla "cargando")
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  {
    path: 'auth',
    loadChildren: () => import('./pages/auth/auth.routes'),
  },
  {
    // Contenedor con la barra de navegación; sus pantallas se dibujan en su propio router-outlet
    path: '',
    loadComponent: () => import('./pages/principal/principal').then((archivo) => archivo.Principal),
    loadChildren: () => import('./pages/principal/principal.routes'),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/no-encontrada/no-encontrada').then((archivo) => archivo.NoEncontrada),
  },
];
