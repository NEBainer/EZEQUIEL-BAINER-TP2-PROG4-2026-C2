import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador de grupo: "hasta" no puede ser anterior a "desde".
// El back también lo controla (400); acá es para avisar antes de mandar la petición.
export const lapsoValido: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const desde = grupo.get('desde')?.value;
  const hasta = grupo.get('hasta')?.value;

  // Si falta alguna, el error que corresponde es "obligatorio", no "lapso al revés"
  if (!desde || !hasta) {
    return null;
  }
  // Los textos AAAA-MM-DD se pueden comparar directo: el orden alfabético coincide con el de las fechas
  return desde <= hasta ? null : { lapsoInvertido: true };
};
