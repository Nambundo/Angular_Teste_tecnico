import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { UserListComponent } from './user-list.component';
import { UsersFacade } from '../data-access/users.facade';
import { ThemeService } from '../../../core/theme/theme.service';
import { User } from '../../../core/models/user.model';

describe('UserListComponent', () => {
  let fixture: ComponentFixture<UserListComponent>;
  let component: UserListComponent;
  let facadeMock: {
    users: ReturnType<typeof signal<User[]>>;
    loading: ReturnType<typeof signal<boolean>>;
    error: ReturnType<typeof signal<string | null>>;
    isEmpty: ReturnType<typeof signal<boolean>>;
    statusUpdatingId: ReturnType<typeof signal<string | null>>;
    deletingId: ReturnType<typeof signal<string | null>>;
    loadUsers: jest.Mock;
    search: jest.Mock;
    reload: jest.Mock;
    updateStatus: jest.Mock;
    deleteUser: jest.Mock;
  };
  let dialogMock: { open: jest.Mock };
  let themeMock: { mode: ReturnType<typeof signal<string>>; effectiveTheme: () => string; setMode: jest.Mock };

  function buildUser(overrides: Partial<User> = {}): User {
    return {
      id: overrides.id ?? '1',
      name: overrides.name ?? 'Giana Sandrini',
      email: overrides.email ?? 'giana@attornatus.com.br',
      cpf: '111.444.777-35',
      phone: '(11) 99999-9999',
      phoneType: 'CELULAR',
      status: overrides.status ?? 'ATIVO',
      role: 'ADMINISTRADOR',
      lastAccess: overrides.lastAccess ?? '2026-07-01T09:42:00.000Z',
      createdAt: '2026-07-01T09:15:00.000Z',
      ...overrides,
    };
  }

  beforeEach(async () => {
    facadeMock = {
      users: signal<User[]>([]),
      loading: signal(false),
      error: signal<string | null>(null),
      isEmpty: signal(false),
      statusUpdatingId: signal<string | null>(null),
      deletingId: signal<string | null>(null),
      loadUsers: jest.fn(),
      search: jest.fn(),
      reload: jest.fn(),
      updateStatus: jest.fn(),
      deleteUser: jest.fn(),
    };

    dialogMock = {
      open: jest.fn().mockReturnValue({ afterClosed: () => of(undefined) }),
    };

    themeMock = {
      mode: signal('system'),
      effectiveTheme: () => 'light',
      setMode: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UserListComponent, NoopAnimationsModule],
      providers: [
        { provide: UsersFacade, useValue: facadeMock },
        { provide: MatDialog, useValue: dialogMock },
        { provide: ThemeService, useValue: themeMock },
        { provide: MatSnackBar, useValue: { open: jest.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
  });

  it('deve ser criado e carregar os usuários ao iniciar', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(facadeMock.loadUsers).toHaveBeenCalled();
  });

  it('deve exibir o indicador de carregamento quando loading for true', () => {
    facadeMock.loading.set(true);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('mat-spinner')).toBeTruthy();
    expect(el.textContent).toContain('Carregando usuários');
  });

  it('deve exibir a mensagem de erro e permitir tentar novamente', () => {
    facadeMock.error.set('Falha ao carregar usuários.');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(el.querySelectorAll('button'));
    const target = buttons.find((b) => b.textContent?.includes('Tentar novamente'))!;
    target.click();

    expect(facadeMock.reload).toHaveBeenCalled();
  });

  it('deve exibir estado vazio quando isEmpty for true', () => {
    facadeMock.isEmpty.set(true);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhum usuário encontrado');
  });

  it('deve renderizar uma linha por usuário retornado', () => {
    facadeMock.users.set([buildUser({ id: '1' }), buildUser({ id: '2', name: 'Outro Usuário' })]);
    fixture.detectChanges();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
  });

  it('deve chamar facade.search com debounce ao digitar no campo de pesquisa', () => {
    jest.useFakeTimers();
    fixture.detectChanges();
    component.searchControl.setValue('gia');

    expect(facadeMock.search).not.toHaveBeenCalled();

    jest.advanceTimersByTime(350);

    expect(facadeMock.search).toHaveBeenCalledWith('gia');
    jest.useRealTimers();
  });

  it('deve abrir o diálogo de criação ao clicar no botão de adicionar', () => {
    fixture.detectChanges();
    component.openCreateDialog();

    expect(dialogMock.open).toHaveBeenCalled();
    const [, config] = dialogMock.open.mock.calls[0];
    expect(config.data).toEqual({ user: null });
  });

  it('deve abrir o diálogo de edição com o usuário selecionado', () => {
    const user = buildUser();
    fixture.detectChanges();
    component.openEditDialog(user);

    const [, config] = dialogMock.open.mock.calls[0];
    expect(config.data).toEqual({ user });
  });

  it('deve calcular corretamente o total de usuários e usuários ativos', () => {
    facadeMock.users.set([
      buildUser({ id: '1', status: 'ATIVO' }),
      buildUser({ id: '2', status: 'INATIVO' }),
      buildUser({ id: '3', status: 'ATIVO' }),
    ]);
    fixture.detectChanges();

    expect(component.totalUsers()).toBe(3);
    expect(component.activeUsers()).toBe(2);
  });

  it('deve ordenar os usuários por nome de forma crescente e decrescente ao alternar a coluna', () => {
    facadeMock.users.set([buildUser({ id: '1', name: 'Zeta' }), buildUser({ id: '2', name: 'Ana' })]);
    fixture.detectChanges();

    expect(component.sortedUsers()[0].name).toBe('Ana');

    component.toggleSort('name');
    expect(component.sortedUsers()[0].name).toBe('Zeta');
  });

  it('deve paginar a listagem de acordo com o tamanho de página selecionado', () => {
    const users = Array.from({ length: 12 }, (_, i) => buildUser({ id: String(i), name: `Usuário ${i}` }));
    facadeMock.users.set(users);
    component.setPageSize(10);
    fixture.detectChanges();

    expect(component.paginatedUsers().length).toBe(10);
    expect(component.totalPages()).toBe(2);

    component.goToPage(1);
    expect(component.paginatedUsers().length).toBe(2);
  });

  it('deve chamar facade.updateStatus ao alterar o status de um usuário', () => {
    const user = buildUser();
    facadeMock.updateStatus.mockReturnValue(of({ ...user, status: 'BLOQUEADO' }));
    fixture.detectChanges();

    component.onStatusChange({ user, status: 'BLOQUEADO' });

    expect(facadeMock.updateStatus).toHaveBeenCalledWith(user.id, 'BLOQUEADO');
  });

  it('deve pedir confirmação e chamar facade.deleteUser ao confirmar a exclusão', () => {
    const user = buildUser();
    facadeMock.deleteUser.mockReturnValue(of(undefined));
    dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
    fixture.detectChanges();

    component.onDelete(user);

    expect(dialogMock.open).toHaveBeenCalled();
    expect(facadeMock.deleteUser).toHaveBeenCalledWith(user.id);
  });

  it('não deve chamar facade.deleteUser quando a exclusão for cancelada', () => {
    const user = buildUser();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(false) });
    fixture.detectChanges();

    component.onDelete(user);

    expect(facadeMock.deleteUser).not.toHaveBeenCalled();
  });

  it('deve adicionar uma notificação e incrementar o contador ao alterar o status com sucesso', () => {
    const user = buildUser();
    facadeMock.updateStatus.mockReturnValue(of({ ...user, status: 'BLOQUEADO' }));
    fixture.detectChanges();

    component.onStatusChange({ user, status: 'BLOQUEADO' });

    expect(component.notifications().length).toBe(1);
    expect(component.notifications()[0].message).toContain('Bloqueado');
    expect(component.unreadCount()).toBe(1);
  });

  it('deve adicionar uma notificação ao excluir um usuário com sucesso', () => {
    const user = buildUser();
    facadeMock.deleteUser.mockReturnValue(of(undefined));
    dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
    fixture.detectChanges();

    component.onDelete(user);

    expect(component.notifications().length).toBe(1);
    expect(component.notifications()[0].message).toContain(user.name);
  });

  it('onNotificationsOpened deve zerar o contador de não lidas', () => {
    fixture.detectChanges();
    component.unreadCount.set(5);

    component.onNotificationsOpened();

    expect(component.unreadCount()).toBe(0);
  });
});
