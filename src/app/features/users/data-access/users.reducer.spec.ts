import { User } from '../../../core/models/user.model';
import { UsersApiActions, UsersPageActions } from './users.actions';
import { usersFeature } from './users.reducer';
import { initialUsersState } from './users.state';

const { reducer, selectUsers, selectLoading, selectError, selectIsEmpty } = usersFeature;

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

describe('usersReducer', () => {
  it('deve retornar o estado inicial para uma ação desconhecida', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state).toEqual(initialUsersState);
  });

  it('search deve atualizar o termo de busca e ligar o loading', () => {
    const state = reducer(initialUsersState, UsersPageActions.search({ term: 'gia' }));
    expect(state.searchTerm).toBe('gia');
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('reload deve ligar o loading sem alterar o termo de busca', () => {
    const withTerm = { ...initialUsersState, searchTerm: 'gia' };
    const state = reducer(withTerm, UsersPageActions.reload());
    expect(state.searchTerm).toBe('gia');
    expect(state.loading).toBe(true);
  });

  it('loadUsersSuccess deve popular a lista e desligar o loading', () => {
    const loadingState = reducer(initialUsersState, UsersPageActions.reload());
    const state = reducer(loadingState, UsersApiActions.loadUsersSuccess({ users: [user] }));
    expect(state.users).toEqual([user]);
    expect(state.loading).toBe(false);
  });

  it('loadUsersFailure deve limpar a lista, desligar loading e setar erro', () => {
    const state = reducer(
      { ...initialUsersState, users: [user] },
      UsersApiActions.loadUsersFailure({ error: 'Falha ao carregar usuários.' })
    );
    expect(state.users).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Falha ao carregar usuários.');
  });

  it('createUser/createUserSuccess deve alternar a flag saving', () => {
    const savingState = reducer(
      initialUsersState,
      UsersPageActions.createUser({
        value: { email: 'a@a.com', name: 'A', cpf: '1', phone: '1', phoneType: 'CELULAR' },
      })
    );
    expect(savingState.saving).toBe(true);

    const state = reducer(savingState, UsersApiActions.createUserSuccess({ user }));
    expect(state.saving).toBe(false);
  });

  it('createUserFailure deve desligar saving e setar savingError', () => {
    const state = reducer(
      { ...initialUsersState, saving: true },
      UsersApiActions.createUserFailure({ error: 'Erro ao criar usuário.' })
    );
    expect(state.saving).toBe(false);
    expect(state.savingError).toBe('Erro ao criar usuário.');
  });

  it('updateStatus deve marcar o id em atualização e updateStatusSuccess deve limpá-lo', () => {
    const updating = reducer(initialUsersState, UsersPageActions.updateStatus({ id: '1', status: 'ATIVO' }));
    expect(updating.statusUpdatingId).toBe('1');

    const state = reducer(updating, UsersApiActions.updateStatusSuccess({ user }));
    expect(state.statusUpdatingId).toBeNull();
  });

  it('deleteUser deve marcar o id em exclusão e deleteUserSuccess deve limpá-lo', () => {
    const deleting = reducer(initialUsersState, UsersPageActions.deleteUser({ id: '1' }));
    expect(deleting.deletingId).toBe('1');

    const state = reducer(deleting, UsersApiActions.deleteUserSuccess({ id: '1' }));
    expect(state.deletingId).toBeNull();
  });

  it('deleteUserFailure deve limpar o id em exclusão e setar deleteError', () => {
    const state = reducer(
      { ...initialUsersState, deletingId: '1' },
      UsersApiActions.deleteUserFailure({ error: 'Erro ao excluir usuário.' })
    );
    expect(state.deletingId).toBeNull();
    expect(state.deleteError).toBe('Erro ao excluir usuário.');
  });

  describe('seletores', () => {
    it('selectUsers, selectLoading e selectError devem refletir o slice do estado', () => {
      const featureState = { users: { ...initialUsersState, users: [user], error: 'x' } };
      expect(selectUsers(featureState)).toEqual([user]);
      expect(selectLoading(featureState)).toBe(false);
      expect(selectError(featureState)).toBe('x');
    });

    it('selectIsEmpty deve ser true somente sem loading, sem erro e sem usuários', () => {
      const empty = { users: initialUsersState };
      expect(selectIsEmpty(empty)).toBe(true);

      const withUsers = { users: { ...initialUsersState, users: [user] } };
      expect(selectIsEmpty(withUsers)).toBe(false);

      const withError = { users: { ...initialUsersState, error: 'falhou' } };
      expect(selectIsEmpty(withError)).toBe(false);

      const withLoading = { users: { ...initialUsersState, loading: true } };
      expect(selectIsEmpty(withLoading)).toBe(false);
    });
  });
});
