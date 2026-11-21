import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { RequestConUsuario } from './token.guard.js';

// Deja pasar solo a los administradores.
// Va siempre DESPUÉS del TokenGuard: @UseGuards(TokenGuard, AdminGuard). El TokenGuard ya verificó
// el token y dejó los datos en req.usuario; este guard solo mira el perfil.
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestConUsuario>();

    if (req.usuario?.perfil !== 'administrador') {
      // 403 y no 401: ya sabemos quién es, pero no tiene permiso
      throw new ForbiddenException('No tenés permisos de administrador');
    }
    return true;
  }
}
