import { Routes } from '@angular/router';

// Pantallas para quien todavía no inició sesión. Cada una se descarga recién cuando se entra.
const authRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login').then((archivo) => archivo.Login),
  },
  {
    path: 'registro',
    loadComponent: () => import('./registro/registro').then((archivo) => archivo.Registro),
  },
];

export default authRoutes;
