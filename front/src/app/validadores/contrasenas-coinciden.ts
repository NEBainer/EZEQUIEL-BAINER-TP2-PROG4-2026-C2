import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador de grupo: compara dos campos del mismo FormGroup.
// Como todo validador, devuelve null si está bien o un objeto con el error si falla.
export const contrasenasCoinciden: ValidatorFn = (grupo: AbstractControl): ValidationErrors | null => {
  const contrasena = grupo.get('contrasena')?.value;
  const repetirContrasena = grupo.get('repetirContrasena')?.value;

  // Si todavía no escribió la repetición, el error que corresponde es "obligatorio", no "no coinciden"
  if (!repetirContrasena) {
    return null;
  }
  return contrasena === repetirContrasena ? null : { contrasenasNoCoinciden: true };
};
