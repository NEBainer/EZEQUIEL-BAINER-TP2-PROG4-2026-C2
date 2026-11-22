import { DatePipe } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Comentario as DatosComentario } from '../../interfaces/comentario';
import { Comentarios } from '../../services/comentarios';
import { InicialPipe } from '../../pipes/inicial-pipe';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo-pipe';
import { AutoCrecer } from '../../directivas/auto-crecer';
import { Enfocar } from '../../directivas/enfocar';

// Un comentario. Si es propio, se puede editar en el lugar.
@Component({
  imports: [AutoCrecer, DatePipe, Enfocar, InicialPipe, ReactiveFormsModule, TiempoRelativoPipe],
  selector: 'app-comentario',
  styleUrl: './comentario.css',
  templateUrl: './comentario.html',
})
export class Comentario {
  private servicio = inject(Comentarios);

  comentario = input.required<DatosComentario>();
  puedeEditar = input(false);

  // Avisa el comentario ya editado, para que la sección lo reemplace en su lista
  editado = output<DatosComentario>();


  editando = signal(false);
  guardando = signal(false);
  error = signal('');
  texto = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(500)],
  });

  empezarEdicion() {
    this.texto.setValue(this.comentario().mensaje);
    this.error.set('');
    this.editando.set(true);
  }

  guardar() {
    if (this.texto.invalid) {
      this.texto.markAsTouched();
      return;
    }

    this.guardando.set(true);
    this.servicio.editar(this.comentario()._id, this.texto.value).subscribe({
      next: (actualizado) => {
        this.guardando.set(false);
        this.editando.set(false);
        this.editado.emit(actualizado);
      },
      error: () => {
        this.guardando.set(false);
        this.error.set('No se pudo guardar el cambio. Probá de nuevo.');
      },
    });
  }
}
