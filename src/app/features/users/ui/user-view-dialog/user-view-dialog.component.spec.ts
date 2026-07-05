import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { User } from '../../../../core/models/user.model';
import { UserViewDialogComponent } from './user-view-dialog.component';

const user: User = {
  id: '1',
  name: 'Giana Sandrini',
  email: 'giana@attornatus.com.br',
  cpf: '111.444.777-35',
  phone: '(11) 99999-9999',
  phoneType: 'CELULAR',
  status: 'ATIVO',
  role: 'ADMINISTRADOR',
  lastAccess: '2026-07-01T09:42:00.000Z',
  createdAt: '2026-07-01T09:15:00.000Z',
};

describe('UserViewDialogComponent', () => {
  let fixture: ComponentFixture<UserViewDialogComponent>;
  let component: UserViewDialogComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserViewDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { user } },
        { provide: MatDialogRef, useValue: { close: jest.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserViewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve ser criado com os dados do usuário', () => {
    expect(component.user).toEqual(user);
    expect(component.initials).toBe('GS');
  });

  it('deve traduzir o perfil e o status para rótulos legíveis', () => {
    expect(component.roleLabel).toBe('Administrador');
    expect(component.statusLabel).toBe('Ativo');
    expect(component.phoneTypeLabel).toBe('Celular');
  });

  it('deve exibir "—" para datas nulas', () => {
    expect(component.formatDate(null)).toBe('—');
  });

  it('deve formatar uma data ISO válida', () => {
    const formatted = component.formatDate('2026-07-01T09:42:00.000Z');
    expect(formatted).toContain('às');
  });

  it('deve exibir nome e e-mail do usuário no template', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Giana Sandrini');
    expect(text).toContain('giana@attornatus.com.br');
  });
});
