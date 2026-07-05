import { TestBed } from '@angular/core/testing';
import { Actions } from '@ngrx/effects';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Subject } from 'rxjs';
import { User } from '../../../core/models/user.model';
import { UsersApiActions, UsersPageActions } from './users.actions';
import { UsersFacade } from './users.facade';
import { initialUsersState } from './users.state';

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

describe('UsersFacade', () => {
  let facade: UsersFacade;
  let store: MockStore;
  let actionsSubject: Subject<unknown>;

  beforeEach(() => {
    actionsSubject = new Subject();

    TestBed.configureTestingModule({
      providers: [
        UsersFacade,
        provideMockStore({ initialState: { users: initialUsersState } }),
        { provide: Actions, useValue: actionsSubject },
      ],
    });

    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');
    facade = TestBed.inject(UsersFacade);
  });

  it('deve ser criado', () => {
    expect(facade).toBeTruthy();
  });

  it('search deve despachar UsersPageActions.search', () => {
    facade.search('gia');
    expect(store.dispatch).toHaveBeenCalledWith(UsersPageActions.search({ term: 'gia' }));
  });

  it('reload deve despachar UsersPageActions.reload', () => {
    facade.reload();
    expect(store.dispatch).toHaveBeenCalledWith(UsersPageActions.reload());
  });

  it('createUser deve despachar a ação e resolver com o usuário criado', (done) => {
    const value = { email: user.email, name: user.name, cpf: user.cpf, phone: user.phone, phoneType: user.phoneType };

    facade.createUser(value).subscribe((created) => {
      expect(created).toEqual(user);
      done();
    });

    expect(store.dispatch).toHaveBeenCalledWith(UsersPageActions.createUser({ value }));
    actionsSubject.next(UsersApiActions.createUserSuccess({ user }));
  });

  it('createUser deve propagar o erro quando a criação falhar', (done) => {
    const value = { email: user.email, name: user.name, cpf: user.cpf, phone: user.phone, phoneType: user.phoneType };

    facade.createUser(value).subscribe({
      error: (err: Error) => {
        expect(err.message).toBe('Erro ao criar usuário.');
        done();
      },
    });

    actionsSubject.next(UsersApiActions.createUserFailure({ error: 'Erro ao criar usuário.' }));
  });

  it('updateStatus deve despachar a ação e resolver com o usuário atualizado', (done) => {
    facade.updateStatus(user.id, 'BLOQUEADO').subscribe((updated) => {
      expect(updated.status).toBe('BLOQUEADO');
      done();
    });

    expect(store.dispatch).toHaveBeenCalledWith(
      UsersPageActions.updateStatus({ id: user.id, status: 'BLOQUEADO' })
    );
    actionsSubject.next(UsersApiActions.updateStatusSuccess({ user: { ...user, status: 'BLOQUEADO' } }));
  });

  it('deleteUser deve despachar a ação e completar ao ter sucesso', (done) => {
    facade.deleteUser(user.id).subscribe(() => {
      done();
    });

    expect(store.dispatch).toHaveBeenCalledWith(UsersPageActions.deleteUser({ id: user.id }));
    actionsSubject.next(UsersApiActions.deleteUserSuccess({ id: user.id }));
  });

  it('deleteUser deve propagar erro quando a exclusão falhar', (done) => {
    facade.deleteUser(user.id).subscribe({
      error: (err: Error) => {
        expect(err.message).toBe('Erro ao excluir usuário.');
        done();
      },
    });

    actionsSubject.next(UsersApiActions.deleteUserFailure({ error: 'Erro ao excluir usuário.' }));
  });
});
