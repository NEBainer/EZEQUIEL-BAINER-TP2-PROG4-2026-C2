import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// Login y registro: si ya hay una sesión, no tiene sentido volver a entrar
export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  // "cargando" confirma con el back si la sesión sigue valiendo antes de entrar
  return auth.obtenerToken() ? router.createUrlTree(['/cargando']) : true;
};
