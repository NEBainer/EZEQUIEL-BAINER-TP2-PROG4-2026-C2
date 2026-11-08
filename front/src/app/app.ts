import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Raíz de la app: solo muestra la pantalla que corresponde a la URL
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
