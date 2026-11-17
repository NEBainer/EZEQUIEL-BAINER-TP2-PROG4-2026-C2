import { Routes } from '@angular/router';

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
];

export default principalRoutes;
