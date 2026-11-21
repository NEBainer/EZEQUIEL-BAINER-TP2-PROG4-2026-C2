import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// Pantallas del panel de administración. Va después de sesionGuard (la ruta padre), así que el usuario ya está validado.
// Es comodidad: la seguridad real es el AdminGuard del back, que responde 403 a quien no es administrador.
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.usuarioActual()?.perfil !== 'administrador') {
    return router.createUrlTree(['/publicaciones']);
  }
  return true;
};
