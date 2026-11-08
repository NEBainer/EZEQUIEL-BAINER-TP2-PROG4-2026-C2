import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import jwt from 'jsonwebtoken';

// Datos que viajan dentro del token
export interface PayloadToken {
  id: string;
  nombreUsuario: string;
  perfil: string;
}

// La petición, con los datos del usuario que deja el guard
export interface RequestConUsuario extends Request {
  usuario: PayloadToken;
}

// Deja pasar solo a quien manda un token válido en el header "Authorization: Bearer <token>"
@Injectable()
export class TokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<RequestConUsuario>();
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      throw new UnauthorizedException('Falta el token de sesión');
    }

    try {
      // verify comprueba la firma y el vencimiento; si algo falla, lanza un error
      const payload = jwt.verify(token, process.env.JWT_SECRETO || '') as PayloadToken;
      // Se guarda en la petición (no en el body, porque un GET no tiene) para saber quién es
      req.usuario = payload;
      return true;
    } catch {
      // 401 y no 403: el problema es que no sabemos quién es, no que le falten permisos
      throw new UnauthorizedException('El token no es válido o ya venció');
    }
  }
}
