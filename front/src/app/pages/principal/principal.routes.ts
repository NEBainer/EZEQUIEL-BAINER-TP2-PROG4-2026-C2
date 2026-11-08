import { Routes } from '@angular/router';

// Pantallas que se muestran dentro de Principal (debajo de la barra de navegación)
const principalRoutes: Routes = [
  {
    path: 'publicaciones',
    loadComponent: () =>
      import('./publicaciones/publicaciones').then((archivo) => archivo.Publicaciones),
  },
  {
    path: 'mi-perfil',
    loadComponent: () => import('./mi-perfil/mi-perfil').then((archivo) => archivo.MiPerfil),
  },
];

export default principalRoutes;
