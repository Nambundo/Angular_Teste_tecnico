import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ConfirmDialogComponent, ConfirmDialogData } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let component: ConfirmDialogComponent;

  function setup(data: ConfirmDialogData) {
    TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: { close: jest.fn() } },
      ],
    });

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('deve exibir o título e a mensagem informados', () => {
    setup({ title: 'Excluir usuário', message: 'Tem certeza?' });

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Excluir usuário');
    expect(text).toContain('Tem certeza?');
  });

  it('deve usar rótulos padrão quando não informados', () => {
    setup({ title: 'Título', message: 'Mensagem' });

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Cancelar');
    expect(text).toContain('Confirmar');
  });

  it('deve usar rótulos customizados quando informados', () => {
    setup({ title: 'Título', message: 'Mensagem', confirmLabel: 'Excluir', cancelLabel: 'Voltar' });

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Excluir');
    expect(text).toContain('Voltar');
  });
});
