import { Routes } from '@angular/router';
import { adminGuard } from '../../guards/admin.guard';

// Pantallas que se muestran dentro de Principal (debajo de la barra de navegación)
const principalRoutes: Routes = [
  {
    path: 'publicaciones',
    loadComponent: () =>
      import('./publicaciones/publicaciones').then((archivo) => archivo.Publicaciones),
  },
  {
    // :id es un parámetro: cambia según la publicación
    path: 'publicaciones/:id',
    loadComponent: () =>
      import('./publicacion-detalle/publicacion-detalle').then((archivo) => archivo.PublicacionDetalle),
  },
  {
    path: 'mi-perfil',
    loadComponent: () => import('./mi-perfil/mi-perfil').then((archivo) => archivo.MiPerfil),
  },
  {
    // "Operador" apunta a /dashboard: así queda marcado en las dos pantallas del panel
    path: 'dashboard',
    pathMatch: 'full',
    redirectTo: 'dashboard/usuarios',
  },
  {
    // Solo administradores: el guard se suma al sesionGuard de la ruta padre
    path: 'dashboard/usuarios',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./dashboard-usuarios/dashboard-usuarios').then((archivo) => archivo.DashboardUsuarios),
  },
  {
    path: 'dashboard/estadisticas',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./dashboard-estadisticas/dashboard-estadisticas').then((archivo) => archivo.DashboardEstadisticas),
  },
];

export default principalRoutes;
