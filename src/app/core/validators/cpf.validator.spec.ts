import { FormControl } from '@angular/forms';
import { cpfValidator } from './cpf.validator';

describe('cpfValidator', () => {
  const control = (value: string) => new FormControl(value);

  it('deve retornar null quando o valor estiver vazio (delega para required)', () => {
    expect(cpfValidator()(control(''))).toBeNull();
  });

  it('deve aceitar um CPF válido com máscara', () => {
    expect(cpfValidator()(control('111.444.777-35'))).toBeNull();
  });

  it('deve aceitar um CPF válido sem máscara', () => {
    expect(cpfValidator()(control('11144477735'))).toBeNull();
  });

  it('deve rejeitar CPF com quantidade de dígitos incorreta', () => {
    expect(cpfValidator()(control('123456'))).toEqual({ cpfInvalido: true });
  });

  it('deve rejeitar CPF com todos os dígitos iguais', () => {
    expect(cpfValidator()(control('111.111.111-11'))).toEqual({ cpfInvalido: true });
  });

  it('deve rejeitar CPF com dígitos verificadores incorretos', () => {
    expect(cpfValidator()(control('111.444.777-36'))).toEqual({ cpfInvalido: true });
  });
});
