import { Pipe, PipeTransform } from '@angular/core';

// Cuánto hace que pasó algo, como en las redes sociales: "recién", "hace 5 min", "hace 3 h", "ayer"
// y, si es más viejo, la fecha (15/11/2026).
// Uso en el template: {{ publicacion.fecha | tiempoRelativo }}
// Se calcula al dibujarse: con la pantalla abierta no se actualiza solo, hasta que se vuelve a mostrar.
@Pipe({
  name: 'tiempoRelativo',
})
export class TiempoRelativoPipe implements PipeTransform {
  transform(valor: string | Date): string {
    const fecha = new Date(valor);
    const ahora = new Date();
    const minutos = Math.floor((ahora.getTime() - fecha.getTime()) / 60000);

    // Menos de 1 minuto (o un reloj apenas adelantado, que daría negativo)
    if (minutos < 1) {
      return 'recién';
    }
    if (minutos < 60) {
      return `hace ${minutos} min`;
    }
    // Del mismo día del calendario: en horas
    if (this.mismoDia(fecha, ahora)) {
      return `hace ${Math.floor(minutos / 60)} h`;
    }
    const ayer = new Date(ahora);
    ayer.setDate(ahora.getDate() - 1);
    if (this.mismoDia(fecha, ayer)) {
      return 'ayer';
    }
    const dia = String(fecha.getDate()).padStart(2, '0');
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    return `${dia}/${mes}/${fecha.getFullYear()}`;
  }

  // Compara día, mes y año en la hora local (no la hora exacta)
  private mismoDia(a: Date, b: Date) {
    return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  }
}
