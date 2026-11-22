import { Component, inject, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Publicaciones } from '../../services/publicaciones';
import { imagenValida } from '../../validadores/imagen-valida';
import { Chispas } from '../../directivas/chispas';
import { AutoCrecer } from '../../directivas/auto-crecer';

// Formulario para publicar. Envía por su cuenta y avisa al padre cuando termina.
@Component({
  imports: [AutoCrecer, Chispas, ReactiveFormsModule],
  selector: 'app-nueva-publicacion',
  styleUrl: './nueva-publicacion.css',
  templateUrl: './nueva-publicacion.html',
})
export class NuevaPublicacion {
  private servicio = inject(Publicaciones);

  publicada = output<void>();
  cancelar = output<void>();

  // Mismas reglas que CrearPublicacionDto en el back
  formulario = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    mensaje: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(1000)] }),
    imagen: new FormControl<File | null>(null, { validators: [imagenValida] }),
  });

  enviando = signal(false);
  errorServidor = signal('');

  invalido(campo: keyof typeof this.formulario.controls) {
    const control = this.formulario.controls[campo];
    return control.touched && control.invalid;
  }

  cargarImagen(evento: Event) {
    const elemento = evento.target as HTMLInputElement;
    const control = this.formulario.controls.imagen;
    control.setValue(elemento.files?.[0] ?? null);
    control.markAsTouched();
  }

  enviar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.errorServidor.set('');

    // FormData porque puede llevar la imagen (D-08). El autor no se manda: lo saca el back del token.
    const valores = this.formulario.getRawValue();
    const datos = new FormData();
    datos.append('titulo', valores.titulo);
    datos.append('mensaje', valores.mensaje);
    if (valores.imagen) {
      datos.append('imagen', valores.imagen);
    }

    this.servicio.crear(datos).subscribe({
      next: () => this.publicada.emit(),
      error: (error: HttpErrorResponse) => {
        this.enviando.set(false);
        if (error.status === 0) {
          this.errorServidor.set('No se pudo conectar con el servidor. Probá de nuevo en unos minutos.');
        } else if (error.status === 401) {
          this.errorServidor.set('Tu sesión venció. Iniciá sesión de nuevo.');
        } else {
          this.errorServidor.set('No se pudo publicar. Revisá los datos y probá de nuevo.');
        }
      },
    });
  }
}
