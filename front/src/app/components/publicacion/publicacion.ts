import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Publicacion as DatosPublicacion } from '../../interfaces/publicacion';
import { Sonidos } from '../../services/sonidos';
import { Corazon } from '../corazon/corazon';

// Cada publicación es un componente. Muestra y avisa: la página decide qué hacer.
@Component({
  imports: [Corazon, DatePipe, RouterLink],
  selector: 'app-publicacion',
  styleUrl: './publicacion.css',
  templateUrl: './publicacion.html',
})
export class Publicacion {
  private sonidos = inject(Sonidos);

  // Datos que entran
  publicacion = input.required<DatosPublicacion>();
  dioLike = input(false);
  puedeEliminar = input(false);
  likeEnCurso = input(false);
  soloLectura = input(false); // true = muestra los me gusta sin botones (ej.: Mi Perfil)

  // Avisos que salen
  alternarLike = output<void>();
  eliminar = output<void>();

  // Se muestra en lugar de la foto si el autor no tiene imagen de perfil
  inicial = computed(() => this.publicacion().autor.nombreUsuario.charAt(0).toUpperCase());

  // Corazones "+1" que están subiendo; cada uno se saca cuando termina su animación
  corazonesExtra = signal<number[]>([]);
  private proximoCorazon = 0;
  latiendo = signal(false);

  tocarMeGusta() {
    this.latiendo.set(true);
    if (!this.dioLike()) {
      this.sonidos.reproducirMeGusta();
      this.corazonesExtra.update((lista) => [...lista, this.proximoCorazon++]);
    }
    this.alternarLike.emit();
  }

  quitarCorazonExtra(id: number) {
    this.corazonesExtra.update((lista) => lista.filter((corazon) => corazon !== id));
  }
}
