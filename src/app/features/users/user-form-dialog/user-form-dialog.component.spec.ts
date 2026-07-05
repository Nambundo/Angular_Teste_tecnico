import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { UserFormDialogComponent, UserFormDialogData } from './user-form-dialog.component';
import { UsersFacade } from '../data-access/users.facade';
import { User } from '../../../core/models/user.model';

describe('UserFormDialogComponent', () => {
  let fixture: ComponentFixture<UserFormDialogComponent>;
  let component: UserFormDialogComponent;
  let dialogRefMock: { close: jest.Mock };
  let storeMock: { createUser: jest.Mock; updateUser: jest.Mock };

  const existingUser: User = {
    id: '42',
    name: 'Fernanda Costa Ribeiro',
    email: 'fernanda.ribeiro@attornatus.com.br',
    cpf: '390.533.447-05',
    phone: '(35) 98888-7654',
    phoneType: 'COMERCIAL',
    status: 'ATIVO',
    role: 'USUARIO',
    lastAccess: null,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  function setup(data: UserFormDialogData) {
    dialogRefMock = { close: jest.fn() };
    storeMock = {
      createUser: jest.fn(),
      updateUser: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [UserFormDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: data },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: UsersFacade, useValue: storeMock },
      ],
    });

    fixture = TestBed.createComponent(UserFormDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('modo de criação', () => {
    beforeEach(() => setup({ user: null }));

    it('deve iniciar com o formulário vazio e inválido', () => {
      expect(component.isEditMode).toBe(false);
      expect(component.form.valid).toBe(false);
    });

    it('deve validar campos obrigatórios', () => {
      expect(component.email.hasError('required')).toBe(true);
      expect(component.name.hasError('required')).toBe(true);
      expect(component.cpf.hasError('required')).toBe(true);
      expect(component.phone.hasError('required')).toBe(true);
    });

    it('deve validar formato de e-mail', () => {
      component.email.setValue('email-invalido');
      expect(component.email.hasError('email')).toBe(true);
    });

    it('deve validar CPF inválido', () => {
      component.cpf.setValue('123.456.789-00');
      expect(component.cpf.hasError('cpfInvalido')).toBe(true);
    });

    it('não deve chamar createUser quando o formulário for inválido', () => {
      component.onSubmit();
      expect(storeMock.createUser).not.toHaveBeenCalled();
    });

    it('deve chamar createUser e fechar o diálogo com o usuário criado quando o formulário for válido', () => {
      const created: User = {
        id: '99',
        ...validFormValue(),
        status: 'PENDENTE',
        role: 'USUARIO',
        lastAccess: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      };
      storeMock.createUser.mockReturnValue(of(created));

      component.form.setValue(validFormValue());
      component.onSubmit();

      expect(storeMock.createUser).toHaveBeenCalledWith(validFormValue());
      expect(dialogRefMock.close).toHaveBeenCalledWith(created);
      expect(component.saving()).toBe(false);
    });

    it('deve exibir mensagem de erro quando a criação falhar', () => {
      storeMock.createUser.mockReturnValue(throwError(() => new Error('Falha ao salvar')));

      component.form.setValue(validFormValue());
      component.onSubmit();

      expect(component.submitError()).toBe('Falha ao salvar');
      expect(dialogRefMock.close).not.toHaveBeenCalled();
    });
  });

  describe('modo de edição', () => {
    beforeEach(() => setup({ user: existingUser }));

    it('deve preencher o formulário automaticamente com os dados do usuário', () => {
      expect(component.isEditMode).toBe(true);
      expect(component.form.getRawValue()).toEqual({
        email: existingUser.email,
        name: existingUser.name,
        cpf: existingUser.cpf,
        phone: existingUser.phone,
        phoneType: existingUser.phoneType,
      });
      expect(component.form.valid).toBe(true);
    });

    it('deve chamar updateUser com o id do usuário existente', () => {
      const updated: User = { ...existingUser, name: 'Nome Alterado' };
      storeMock.updateUser.mockReturnValue(of(updated));

      component.name.setValue('Nome Alterado');
      component.onSubmit();

      expect(storeMock.updateUser).toHaveBeenCalledWith(existingUser.id, {
        email: existingUser.email,
        name: 'Nome Alterado',
        cpf: existingUser.cpf,
        phone: existingUser.phone,
        phoneType: existingUser.phoneType,
      });
      expect(dialogRefMock.close).toHaveBeenCalledWith(updated);
    });
  });

  function validFormValue() {
    return {
      email: 'novo@attornatus.com.br',
      name: 'Usuário Válido',
      cpf: '111.444.777-35',
      phone: '(35) 99999-0001',
      phoneType: 'CELULAR' as const,
    };
  }
});
