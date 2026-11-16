import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ComentariosService } from './comentarios.service.js';
import { CrearComentarioDto } from './dto/crear-comentario.dto.js';
import { EditarComentarioDto } from './dto/editar-comentario.dto.js';
import { ListarComentariosDto } from './dto/listar-comentarios.dto.js';
import { IdComentarioDto } from './dto/id-comentario.dto.js';
import { TokenGuard } from '../auth/token.guard.js';
import type { RequestConUsuario } from '../auth/token.guard.js';

// Todas las rutas de comentarios requieren haber iniciado sesión
@UseGuards(TokenGuard)
@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @Post()
  crear(@Body() datos: CrearComentarioDto, @Req() req: RequestConUsuario) {
    return this.comentariosService.crear(datos, req.usuario.id);
  }

  // GET /comentarios?publicacion=...&offset=0&limit=5
  @Get()
  listar(@Query() filtros: ListarComentariosDto) {
    return this.comentariosService.listar(filtros);
  }

  @Put(':id')
  editar(
    @Param() params: IdComentarioDto,
    @Body() datos: EditarComentarioDto,
    @Req() req: RequestConUsuario,
  ) {
    return this.comentariosService.editar(params.id, datos, req.usuario.id);
  }
}
