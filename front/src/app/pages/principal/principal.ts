import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

// Contenedor de las pantallas con sesión: barra de navegación + la pantalla actual en su router-outlet
@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-principal',
  styleUrl: './principal.css',
  templateUrl: './principal.html',
})
export class Principal {}
