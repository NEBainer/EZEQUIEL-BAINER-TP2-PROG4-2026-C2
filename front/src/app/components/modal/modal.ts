import { AfterViewInit, Component, ElementRef, inject, input, output } from '@angular/core';

// Modal reutilizable (reemplaza a alert y confirm).
// Quien lo usa decide cuándo se muestra (con @if) y qué texto lleva (lo que pone entre las etiquetas).
@Component({
  imports: [],
  selector: 'app-modal',
  styleUrl: './modal.css',
  templateUrl: './modal.html',
  // Esc cierra el modal desde cualquier parte de la página
  host: { '(document:keydown.escape)': 'cancelar.emit()' },
})
export class Modal implements AfterViewInit {
  private elemento = inject(ElementRef);

  // Datos que entran
  titulo = input.required<string>();
  textoConfirmar = input('Aceptar');
  textoCancelar = input(''); // vacío = modal de aviso, con un solo botón

  // Avisos que salen: el padre decide qué hacer
  confirmar = output<void>();
  cancelar = output<void>();

  // Al abrirse, el foco va al botón principal: Enter confirma y el lector de pantalla arranca en el modal
  ngAfterViewInit() {
    this.elemento.nativeElement.querySelector('.boton')?.focus();
  }
}
