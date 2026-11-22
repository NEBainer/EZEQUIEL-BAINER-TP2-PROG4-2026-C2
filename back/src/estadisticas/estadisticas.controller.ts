import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { EstadisticasService } from './estadisticas.service.js';
import { LapsoDto } from './dto/lapso.dto.js';
import { TokenGuard } from '../auth/token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';

// Todas las rutas son solo para administradores: el guard puesto en la clase se aplica a cada una.
// Primero TokenGuard (401 si no hay token válido) y después AdminGuard (403 si no es administrador).
@Controller('estadisticas')
@UseGuards(TokenGuard, AdminGuard)
export class EstadisticasController {
  constructor(private readonly estadisticasService: EstadisticasService) {}

  // GET /estadisticas/publicaciones-por-usuario?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
  @Get('publicaciones-por-usuario')
  publicacionesPorUsuario(@Query() lapso: LapsoDto) {
    return this.estadisticasService.publicacionesPorUsuario(lapso);
  }

  // GET /estadisticas/comentarios?desde=AAAA-MM-DD&hasta=AAAA-MM-DD (uno por día del lapso)
  @Get('comentarios')
  comentariosPorDia(@Query() lapso: LapsoDto) {
    return this.estadisticasService.comentariosPorDia(lapso);
  }

  // GET /estadisticas/comentarios-por-publicacion?desde=AAAA-MM-DD&hasta=AAAA-MM-DD
  @Get('comentarios-por-publicacion')
  comentariosPorPublicacion(@Query() lapso: LapsoDto) {
    return this.estadisticasService.comentariosPorPublicacion(lapso);
  }
}
