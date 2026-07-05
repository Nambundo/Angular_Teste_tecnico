import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { User, UserStatus } from '../../../../core/models/user.model';
import { UserTableRowComponent } from './user-table-row.component';

const user: User = {
  id: '1',
  name: 'Giana Sandrini',
  email: 'giana@attornatus.com.br',
  cpf: '111.444.777-35',
  phone: '(11) 99999-9999',
  phoneType: 'CELULAR',
  status: 'ATIVO',
  role: 'ADMINISTRADOR',
  lastAccess: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

@Component({
  standalone: true,
  imports: [UserTableRowComponent],
  template: `
    <table>
      <tbody>
        <tr
          app-user-row
          [user]="user"
          [statusUpdating]="statusUpdating"
          [deleting]="deleting"
          (view)="onView($event)"
          (edit)="onEdit($event)"
          (remove)="onRemove($event)"
          (statusChange)="onStatusChange($event)"
        ></tr>
      </tbody>
    </table>
  `,
})
class HostComponent {
  user: User = user;
  statusUpdating = false;
  deleting = false;

  onView = jest.fn();
  onEdit = jest.fn();
  onRemove = jest.fn();
  onStatusChange = jest.fn();
}

describe('UserTableRowComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve renderizar nome, e-mail e telefone do usuário', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Giana Sandrini');
    expect(text).toContain('giana@attornatus.com.br');
    expect(text).toContain('(11) 99999-9999');
  });

  it('deve emitir "view" ao clicar no botão de visualizar', () => {
    const rowDebug = fixture.debugElement.query(By.directive(UserTableRowComponent));
    const viewButton: HTMLButtonElement = rowDebug.nativeElement.querySelector(
      'button[aria-label="Visualizar usuário"]'
    );
    viewButton.click();

    expect(host.onView).toHaveBeenCalledWith(user);
  });

  it('deve emitir "edit" ao clicar no botão de editar', () => {
    const rowDebug = fixture.debugElement.query(By.directive(UserTableRowComponent));
    const editButton: HTMLButtonElement = rowDebug.nativeElement.querySelector(
      'button[aria-label="Editar usuário"]'
    );
    editButton.click();

    expect(host.onEdit).toHaveBeenCalledWith(user);
  });

  it('deve emitir "remove" ao clicar no botão de excluir', () => {
    const rowDebug = fixture.debugElement.query(By.directive(UserTableRowComponent));
    const deleteButton: HTMLButtonElement = rowDebug.nativeElement.querySelector(
      'button[aria-label="Excluir usuário"]'
    );
    deleteButton.click();

    expect(host.onRemove).toHaveBeenCalledWith(user);
  });

  it('deve desabilitar o botão de excluir enquanto "deleting" for verdadeiro', () => {
    host.deleting = true;
    fixture.detectChanges();

    const rowDebug = fixture.debugElement.query(By.directive(UserTableRowComponent));
    const deleteButton: HTMLButtonElement = rowDebug.nativeElement.querySelector(
      'button[aria-label="Excluir usuário"]'
    );
    expect(deleteButton.disabled).toBe(true);
  });

  it('deve emitir statusChange com o usuário e o novo status', () => {
    const rowInstance = fixture.debugElement.query(By.directive(UserTableRowComponent))
      .componentInstance as UserTableRowComponent;

    rowInstance.onStatusChange('BLOQUEADO' as UserStatus);

    expect(host.onStatusChange).toHaveBeenCalledWith({ user, status: 'BLOQUEADO' });
  });
});
