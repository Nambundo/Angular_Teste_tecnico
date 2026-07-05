import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Valida números de telefone brasileiros (fixo ou celular), com ou sem máscara.
 * Aceita 10 dígitos (fixo/comercial/residencial) ou 11 dígitos (celular com 9º dígito).
 */
export function phoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string = control.value;

    if (!value) {
      return null;
    }

    const digits = value.replace(/\D/g, '');

    if (digits.length < 10 || digits.length > 11) {
      return { phoneInvalido: true };
    }

    return null;
  };
}
