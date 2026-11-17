import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PublicacionesService } from './publicaciones.service.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto.js';
import { IdPublicacionDto } from './dto/id-publicacion.dto.js';
import { TokenGuard } from '../auth/token.guard.js';
import type { RequestConUsuario } from '../auth/token.guard.js';

// Todas las rutas de publicaciones requieren haber iniciado sesión
@UseGuards(TokenGuard)
@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  // Recibe form-data: los textos van al DTO y la imagen opcional (máx. 2 MB) a "archivo"
  @Post()
  @UseInterceptors(FileInterceptor('imagen', { limits: { fileSize: 2 * 1024 * 1024 } }))
  crear(
    @Body() datos: CrearPublicacionDto,
    @Req() req: RequestConUsuario,
    @UploadedFile() archivo?: Express.Multer.File,
  ) {
    // El autor es quien dice el token verificado por el guard
    return this.publicacionesService.crear(datos, req.usuario.id, archivo);
  }

  // Filtros por la URL: ?orden=likes&autor=...&offset=0&limit=10
  @Get()
  listar(@Query() filtros: ListarPublicacionesDto) {
    return this.publicacionesService.listar(filtros);
  }

  @Get(':id')
  obtener(@Param() params: IdPublicacionDto) {
    return this.publicacionesService.obtener(params.id);
  }

  @Delete(':id')
  eliminar(@Param() params: IdPublicacionDto, @Req() req: RequestConUsuario) {
    return this.publicacionesService.eliminar(params.id, req.usuario);
  }

  @Post(':id/likes')
  darLike(@Param() params: IdPublicacionDto, @Req() req: RequestConUsuario) {
    return this.publicacionesService.darLike(params.id, req.usuario.id);
  }

  @Delete(':id/likes')
  quitarLike(@Param() params: IdPublicacionDto, @Req() req: RequestConUsuario) {
    return this.publicacionesService.quitarLike(params.id, req.usuario.id);
  }
}
