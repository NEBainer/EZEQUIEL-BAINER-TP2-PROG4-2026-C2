import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  HttpCode,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsuariosService } from './usuarios.service.js';
import { CrearUsuarioAdminDto } from './dto/crear-usuario-admin.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { IdUsuarioDto } from './dto/id-usuario.dto.js';
import { TokenGuard } from '../auth/token.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import type { RequestConUsuario } from '../auth/token.guard.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  // PATCH /usuarios/mi-perfil: el usuario logueado edita su propio perfil.
  // Va antes que @Patch(':id'): si no, Nest tomaría "mi-perfil" como si fuera un id.
  @Patch('mi-perfil')
  @UseGuards(TokenGuard)
  editarPerfil(@Body() datos: EditarPerfilDto, @Req() req: RequestConUsuario) {
    return this.usuariosService.editarPerfil(req.usuario.id, datos);
  }

  // POST /usuarios: un administrador da de alta un usuario eligiendo su perfil.
  // Mismos datos que el registro (con foto opcional), pero responde sin token: el admin no entra como ese usuario.
  @Post()
  @UseGuards(TokenGuard, AdminGuard)
  @UseInterceptors(FileInterceptor('imagenPerfil', { limits: { fileSize: 2 * 1024 * 1024 } }))
  alta(@Body() datos: CrearUsuarioAdminDto, @UploadedFile() archivo?: Express.Multer.File) {
    return this.usuariosService.registrar(datos, archivo);
  }

  // GET /usuarios: listado para el panel de administración.
  // Primero TokenGuard (¿quién sos? → 401), después AdminGuard (¿sos administrador? → 403).
  @Get()
  @UseGuards(TokenGuard, AdminGuard)
  listar() {
    return this.usuariosService.listar();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usuariosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() actualizarUsuarioDto: ActualizarUsuarioDto) {
    return this.usuariosService.update(+id, actualizarUsuarioDto);
  }

  // DELETE /usuarios/:id: baja lógica (no borra el documento, lo deja con activo: false).
  // El id del administrador sale del token, para que no pueda deshabilitarse a sí mismo.
  @Delete(':id')
  @UseGuards(TokenGuard, AdminGuard)
  deshabilitar(@Param() params: IdUsuarioDto, @Req() req: RequestConUsuario) {
    return this.usuariosService.deshabilitar(params.id, req.usuario.id);
  }

  // POST /usuarios/:id/rehabilitar: alta lógica. 200 y no 201, porque no crea nada nuevo.
  @Post(':id/rehabilitar')
  @HttpCode(200)
  @UseGuards(TokenGuard, AdminGuard)
  rehabilitar(@Param() params: IdUsuarioDto) {
    return this.usuariosService.rehabilitar(params.id);
  }
}
