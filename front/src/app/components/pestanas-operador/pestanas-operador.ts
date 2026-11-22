import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

// Pestañas del modo operador (solo administradores): pasan de Usuarios a Estadísticas y vuelta.
// Va arriba de las dos pantallas del panel; la pestaña de la pantalla actual queda marcada.
@Component({
  selector: 'app-pestanas-operador',
  imports: [RouterLink, RouterLinkActive],
  styleUrl: './pestanas-operador.css',
  templateUrl: './pestanas-operador.html',
})
export class PestanasOperador {}
