import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, firstValueFrom, of, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import { UsersApiService } from '../../../core/services/users-api.service';
import { User } from '../../../core/models/user.model';
import { UsersApiActions, UsersPageActions } from './users.actions';
import { UsersEffects } from './users.effects';
import { selectSearchTerm } from './users.reducer';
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

describe('UsersEffects', () => {
  let actions$: Observable<unknown>;
  let effects: UsersEffects;
  let apiMock: {
    getUsers: jest.Mock;
    createUser: jest.Mock;
    updateUser: jest.Mock;
    updateStatus: jest.Mock;
    deleteUser: jest.Mock;
  };

  function setup() {
    apiMock = {
      getUsers: jest.fn(),
      createUser: jest.fn(),
      updateUser: jest.fn(),
      updateStatus: jest.fn(),
      deleteUser: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        UsersEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState: { users: initialUsersState } }),
        { provide: UsersApiService, useValue: apiMock },
      ],
    });

    effects = TestBed.inject(UsersEffects);
  }

  it('loadUsers$ deve emitir loadUsersSuccess quando a API responde com sucesso', async () => {
    setup();
    apiMock.getUsers.mockReturnValue(of([user]));

    actions$ = of(UsersPageActions.search({ term: 'gia' }));

    const result = await firstValueFrom(effects.loadUsers$.pipe(take(1)));

    expect(apiMock.getUsers).toHaveBeenCalled();
    expect(result).toEqual(UsersApiActions.loadUsersSuccess({ users: [user] }));
  });

  it('loadUsers$ deve emitir loadUsersFailure quando a API falha', async () => {
    setup();
    apiMock.getUsers.mockReturnValue(throwError(() => new Error('Falha ao carregar usuários.')));

    actions$ = of(UsersPageActions.reload());

    const result = await firstValueFrom(effects.loadUsers$.pipe(take(1)));

    expect(result).toEqual(
      UsersApiActions.loadUsersFailure({ error: 'Falha ao carregar usuários.' })
    );
  });

  it('createUser$ deve emitir createUserSuccess', async () => {
    setup();
    apiMock.createUser.mockReturnValue(of(user));

    actions$ = of(
      UsersPageActions.createUser({
        value: { email: user.email, name: user.name, cpf: user.cpf, phone: user.phone, phoneType: user.phoneType },
      })
    );

    const result = await firstValueFrom(effects.createUser$.pipe(take(1)));
    expect(result).toEqual(UsersApiActions.createUserSuccess({ user }));
  });

  it('updateStatus$ deve emitir updateStatusSuccess', async () => {
    setup();
    apiMock.updateStatus.mockReturnValue(of({ ...user, status: 'BLOQUEADO' }));

    actions$ = of(UsersPageActions.updateStatus({ id: user.id, status: 'BLOQUEADO' }));

    const result = await firstValueFrom(effects.updateStatus$.pipe(take(1)));
    expect(result).toEqual(UsersApiActions.updateStatusSuccess({ user: { ...user, status: 'BLOQUEADO' } }));
  });

  it('deleteUser$ deve emitir deleteUserSuccess', async () => {
    setup();
    apiMock.deleteUser.mockReturnValue(of(user.id));

    actions$ = of(UsersPageActions.deleteUser({ id: user.id }));

    const result = await firstValueFrom(effects.deleteUser$.pipe(take(1)));
    expect(result).toEqual(UsersApiActions.deleteUserSuccess({ id: user.id }));
  });

  it('deleteUser$ deve emitir deleteUserFailure quando a API falha', async () => {
    setup();
    apiMock.deleteUser.mockReturnValue(throwError(() => new Error('Usuário não encontrado.')));

    actions$ = of(UsersPageActions.deleteUser({ id: 'invalido' }));

    const result = await firstValueFrom(effects.deleteUser$.pipe(take(1)));
    expect(result).toEqual(UsersApiActions.deleteUserFailure({ error: 'Usuário não encontrado.' }));
  });

  it('reloadAfterMutation$ deve disparar reload após uma mutação bem-sucedida', async () => {
    setup();

    actions$ = of(UsersApiActions.createUserSuccess({ user }));

    const result = await firstValueFrom(effects.reloadAfterMutation$.pipe(take(1)));
    expect(result).toEqual(UsersPageActions.reload());
  });
});
