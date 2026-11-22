import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';

// Pone el cursor en el campo apenas aparece, para escribir sin tener que hacer clic.
// Pensada para formularios que se abren con un botón (ej.: "Editar"): el campo aparece con un @if.
// Uso: <input appEnfocar> o <textarea appEnfocar>
@Directive({
  selector: 'input[appEnfocar], textarea[appEnfocar]',
})
export class Enfocar implements AfterViewInit {
  private elemento = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);

  // No escucha ningún evento: actúa sola, una vez, cuando el campo ya está en la pantalla
  ngAfterViewInit() {
    const campo = this.elemento.nativeElement;
    campo.focus();
    // Si ya tiene texto (se está editando), el cursor va al final y no al principio
    const largo = campo.value.length;
    campo.setSelectionRange(largo, largo);
  }
}
