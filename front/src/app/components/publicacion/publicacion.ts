import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { Publicacion as DatosPublicacion } from '../../interfaces/publicacion';

// Cada publicación es un cartucho. Solo muestra y avisa: la página decide qué hacer.
@Component({
  imports: [DatePipe],
  selector: 'app-publicacion',
  styleUrl: './publicacion.css',
  templateUrl: './publicacion.html',
})
export class Publicacion {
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
}
