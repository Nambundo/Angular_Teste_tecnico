import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Valida o formato e os dígitos verificadores de um CPF.
 * Aceita CPF com ou sem máscara (000.000.000-00).
 */
export function cpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string = control.value;

    if (!value) {
      return null; // required cuida de campo vazio
    }

    const cpf = value.replace(/\D/g, '');

    if (cpf.length !== 11) {
      return { cpfInvalido: true };
    }

    // Rejeita sequências repetidas, ex: 111.111.111-11
    if (/^(\d)\1{10}$/.test(cpf)) {
      return { cpfInvalido: true };
    }

    if (!isCpfCheckDigitsValid(cpf)) {
      return { cpfInvalido: true };
    }

    return null;
  };
}

function isCpfCheckDigitsValid(cpf: string): boolean {
  const digits = cpf.split('').map(Number);

  const calcDigit = (base: number[]): number => {
    let sum = 0;
    let multiplier = base.length + 1;
    for (const digit of base) {
      sum += digit * multiplier;
      multiplier--;
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  const firstNineDigits = digits.slice(0, 9);
  const firstCheckDigit = calcDigit(firstNineDigits);
  if (firstCheckDigit !== digits[9]) {
    return false;
  }

  const firstTenDigits = digits.slice(0, 10);
  const secondCheckDigit = calcDigit(firstTenDigits);
  return secondCheckDigit === digits[10];
}
