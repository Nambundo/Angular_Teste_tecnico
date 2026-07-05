import { FormControl } from '@angular/forms';
import { phoneValidator } from './phone.validator';

describe('phoneValidator', () => {
  const control = (value: string) => new FormControl(value);

  it('deve retornar null quando o valor estiver vazio (delega para required)', () => {
    expect(phoneValidator()(control(''))).toBeNull();
  });

  it('deve aceitar celular com 11 dígitos e máscara', () => {
    expect(phoneValidator()(control('(35) 99999-0001'))).toBeNull();
  });

  it('deve aceitar telefone fixo com 10 dígitos', () => {
    expect(phoneValidator()(control('(35) 3471-2020'))).toBeNull();
  });

  it('deve rejeitar telefone com menos de 10 dígitos', () => {
    expect(phoneValidator()(control('123456789'))).toEqual({ phoneInvalido: true });
  });

  it('deve rejeitar telefone com mais de 11 dígitos', () => {
    expect(phoneValidator()(control('123456789012'))).toEqual({ phoneInvalido: true });
  });
});
