import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { initialUsersState } from './users.state';
import { UsersApiActions, UsersPageActions } from './users.actions';

export const usersFeature = createFeature({
  name: 'users',
  reducer: createReducer(
    initialUsersState,

    on(UsersPageActions.search, (state, { term }) => ({
      ...state,
      searchTerm: term,
      loading: true,
      error: null,
    })),

    on(UsersPageActions.loadUsers, UsersPageActions.reload, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),

    on(UsersApiActions.loadUsersSuccess, (state, { users }) => ({
      ...state,
      users,
      loading: false,
    })),

    on(UsersApiActions.loadUsersFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
      users: [],
    })),

    on(UsersPageActions.createUser, (state) => ({ ...state, saving: true, savingError: null })),
    on(UsersApiActions.createUserSuccess, (state) => ({ ...state, saving: false })),
    on(UsersApiActions.createUserFailure, (state, { error }) => ({
      ...state,
      saving: false,
      savingError: error,
    })),

    on(UsersPageActions.updateUser, (state) => ({ ...state, saving: true, savingError: null })),
    on(UsersApiActions.updateUserSuccess, (state) => ({ ...state, saving: false })),
    on(UsersApiActions.updateUserFailure, (state, { error }) => ({
      ...state,
      saving: false,
      savingError: error,
    })),

    on(UsersPageActions.updateStatus, (state, { id }) => ({ ...state, statusUpdatingId: id })),
    on(UsersApiActions.updateStatusSuccess, (state) => ({ ...state, statusUpdatingId: null })),
    on(UsersApiActions.updateStatusFailure, (state, { error }) => ({
      ...state,
      statusUpdatingId: null,
      error,
    })),

    on(UsersPageActions.deleteUser, (state, { id }) => ({
      ...state,
      deletingId: id,
      deleteError: null,
    })),
    on(UsersApiActions.deleteUserSuccess, (state) => ({ ...state, deletingId: null })),
    on(UsersApiActions.deleteUserFailure, (state, { error }) => ({
      ...state,
      deletingId: null,
      deleteError: error,
    }))
  ),
  extraSelectors: ({ selectUsers, selectLoading, selectError }) => ({
    selectIsEmpty: createSelector(
      selectUsers,
      selectLoading,
      selectError,
      (users, loading, error) => !loading && !error && users.length === 0
    ),
  }),
});

export const {
  name: usersFeatureKey,
  reducer: usersReducer,
  selectUsers,
  selectLoading,
  selectError,
  selectSearchTerm,
  selectSaving,
  selectSavingError,
  selectStatusUpdatingId,
  selectDeletingId,
  selectDeleteError,
  selectIsEmpty,
} = usersFeature;
