import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
    TestBed.flushEffects();
  });

  it('deve ser criado com o modo "system" por padrão', () => {
    expect(service.mode()).toBe('system');
  });

  it('deve aplicar o atributo data-theme no elemento raiz', () => {
    expect(['light', 'dark']).toContain(document.documentElement.getAttribute('data-theme'));
  });

  it('setMode("dark") deve atualizar o modo e o tema efetivo', () => {
    service.setMode('dark');
    TestBed.flushEffects();

    expect(service.mode()).toBe('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('setMode("light") deve atualizar o modo e o tema efetivo', () => {
    service.setMode('light');
    TestBed.flushEffects();

    expect(service.mode()).toBe('light');
    expect(service.effectiveTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('deve persistir a preferência escolhida no localStorage', () => {
    service.setMode('dark');
    TestBed.flushEffects();

    expect(localStorage.getItem('attornatus:theme')).toBe('dark');
  });
});
