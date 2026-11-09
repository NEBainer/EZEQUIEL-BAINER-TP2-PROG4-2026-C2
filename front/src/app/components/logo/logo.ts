import { Component, computed, input } from '@angular/core';

// Medidas del dibujo del joystick, en píxeles de pixel art
const ANCHO_DIBUJO = 31;
const ALTO_DIBUJO = 42;

// Logo de Fichín: el joystick reemplaza a la Í y su bola roja hace de tilde
@Component({
  selector: 'app-logo',
  styleUrl: './logo.css',
  templateUrl: './logo.html',
})
export class Logo {
  // Múltiplos de 32 para que cada píxel del joystick mida un número entero y se vea nítido
  tamano = input(32);

  anchoJoystick = computed(() => (ANCHO_DIBUJO * this.tamano()) / 32);
  altoJoystick = computed(() => (ALTO_DIBUJO * this.tamano()) / 32);
}
