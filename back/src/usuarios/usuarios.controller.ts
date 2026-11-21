import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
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

  @Post()
  create(@Body() crearUsuarioDto: CrearUsuarioDto) {
    return this.usuariosService.create(crearUsuarioDto);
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

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(+id);
  }
}
