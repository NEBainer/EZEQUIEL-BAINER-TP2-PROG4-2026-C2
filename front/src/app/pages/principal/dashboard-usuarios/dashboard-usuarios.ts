import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Spinner } from '../../../components/spinner/spinner';
import { Usuario } from '../../../interfaces/usuario';
import { Auth } from '../../../services/auth';
import { Usuarios } from '../../../services/usuarios';

// Panel de administración de usuarios: listado con baja y alta lógica.
// Solo llegan administradores (adminGuard), y el back igual lo controla con su AdminGuard (403).
@Component({
  imports: [Spinner],
  selector: 'app-dashboard-usuarios',
  styleUrl: './dashboard-usuarios.css',
  templateUrl: './dashboard-usuarios.html',
})
export class DashboardUsuarios implements OnInit, OnDestroy {
  private auth = inject(Auth);
  private servicio = inject(Usuarios);
  private suscripcion?: Subscription;

  usuarios = signal<Usuario[]>([]);
  cargando = signal(true);
  error = signal('');

  // Ids de los usuarios con una baja o alta en camino: su botón queda deshabilitado mientras tanto
  enCurso = signal<string[]>([]);
  aviso = signal('');
  errorAccion = signal('');

  private miId = computed(() => this.auth.usuarioActual()?._id);

  ngOnInit() {
    this.cargar();
  }

  ngOnDestroy() {
    this.suscripcion?.unsubscribe();
  }

  cargar() {
    this.suscripcion?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.suscripcion = this.servicio.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los usuarios.');
        this.cargando.set(false);
      },
    });
  }

  // Un administrador no puede deshabilitarse a sí mismo (el back respondería 400): ni se muestra el botón
  esYo(usuario: Usuario) {
    return usuario._id === this.miId();
  }

  estaEnCurso(usuario: Usuario) {
    return this.enCurso().includes(usuario._id);
  }

  // Sin modal de confirmación: es reversible, y el botón "Rehabilitar" que aparece después funciona como deshacer
  alternarActivo(usuario: Usuario) {
    this.enCurso.update((ids) => [...ids, usuario._id]);
    this.aviso.set('');
    this.errorAccion.set('');

    const peticion = usuario.activo
      ? this.servicio.deshabilitar(usuario._id)
      : this.servicio.rehabilitar(usuario._id);

    peticion.subscribe({
      next: (actualizado) => {
        // Se reemplaza solo ese usuario, con un array nuevo para que el signal avise el cambio
        this.usuarios.update((lista) => lista.map((u) => (u._id === actualizado._id ? actualizado : u)));
        this.aviso.set(
          `${actualizado.nombreUsuario} fue ${actualizado.activo ? 'rehabilitado' : 'deshabilitado'}.`,
        );
        this.terminar(usuario._id);
      },
      error: () => {
        this.errorAccion.set(`No se pudo cambiar el estado de ${usuario.nombreUsuario}. Probá de nuevo.`);
        this.terminar(usuario._id);
      },
    });
  }

  private terminar(id: string) {
    this.enCurso.update((ids) => ids.filter((otro) => otro !== id));
  }
}
