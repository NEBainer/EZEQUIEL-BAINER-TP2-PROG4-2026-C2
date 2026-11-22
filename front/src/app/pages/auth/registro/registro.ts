import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';
import { Modal } from '../../../components/modal/modal';
import { Logo } from '../../../components/logo/logo';
import { FormularioUsuario } from '../../../components/formulario-usuario/formulario-usuario';

// Registro público. Los campos y las validaciones están en <app-formulario-usuario> (compartido con el panel de
// administración, D-14); esta pantalla decide qué hacer con los datos: registrarse y entrar.
@Component({
  imports: [FormularioUsuario, Logo, Modal, RouterLink],
  selector: 'app-registro',
  styleUrl: './registro.css',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(Auth);
  private router = inject(Router);

  cargando = signal(false);
  errorServidor = signal('');
  cuentaCreada = signal(false);

  // El registro ya dejó la sesión iniciada: cerrar el modal de cualquier forma lleva a la app
  entrar() {
    this.router.navigate(['/publicaciones']);
  }

  // Llega desde el output del formulario, con los datos ya validados y armados
  registrar(datos: FormData) {
    this.cargando.set(true);
    this.errorServidor.set('');

    this.auth.registro(datos).subscribe({
      next: () => {
        this.cargando.set(false);
        this.cuentaCreada.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        if (error.status === 0) {
          this.errorServidor.set('No se pudo conectar con el servidor. Probá de nuevo en unos minutos.');
        } else if (error.status === 400) {
          // El back manda un texto (correo repetido) o una lista (validaciones del DTO)
          const mensaje = error.error.message;
          this.errorServidor.set(Array.isArray(mensaje) ? mensaje.join('. ') : mensaje);
        } else {
          this.errorServidor.set('Algo salió mal. Probá de nuevo.');
        }
      },
    });
  }
}
