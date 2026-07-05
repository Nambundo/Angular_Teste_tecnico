import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { UsersApiService } from '../../../core/services/users-api.service';
import { UsersApiActions, UsersPageActions } from './users.actions';
import { selectSearchTerm } from './users.reducer';

@Injectable()
export class UsersEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(UsersApiService);

  /** Carrega (ou recarrega) a listagem sempre que o termo de busca muda ou um reload é solicitado. */
  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersPageActions.loadUsers, UsersPageActions.search, UsersPageActions.reload),
      withLatestFrom(this.store.select(selectSearchTerm)),
      switchMap(([, term]) =>
        this.api.getUsers(term).pipe(
          map((users) => UsersApiActions.loadUsersSuccess({ users })),
          catchError((err: Error) =>
            of(UsersApiActions.loadUsersFailure({ error: err.message ?? 'Erro ao carregar usuários.' }))
          )
        )
      )
    )
  );

  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersPageActions.createUser),
      switchMap(({ value }) =>
        this.api.createUser(value).pipe(
          map((user) => UsersApiActions.createUserSuccess({ user })),
          catchError((err: Error) =>
            of(UsersApiActions.createUserFailure({ error: err.message ?? 'Erro ao criar usuário.' }))
          )
        )
      )
    )
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersPageActions.updateUser),
      switchMap(({ id, value }) =>
        this.api.updateUser(id, value).pipe(
          map((user) => UsersApiActions.updateUserSuccess({ user })),
          catchError((err: Error) =>
            of(UsersApiActions.updateUserFailure({ error: err.message ?? 'Erro ao atualizar usuário.' }))
          )
        )
      )
    )
  );

  updateStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersPageActions.updateStatus),
      mergeMap(({ id, status }) =>
        this.api.updateStatus(id, status).pipe(
          map((user) => UsersApiActions.updateStatusSuccess({ user })),
          catchError((err: Error) =>
            of(UsersApiActions.updateStatusFailure({ error: err.message ?? 'Erro ao atualizar status.' }))
          )
        )
      )
    )
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersPageActions.deleteUser),
      mergeMap(({ id }) =>
        this.api.deleteUser(id).pipe(
          map(() => UsersApiActions.deleteUserSuccess({ id })),
          catchError((err: Error) =>
            of(UsersApiActions.deleteUserFailure({ error: err.message ?? 'Erro ao excluir usuário.' }))
          )
        )
      )
    )
  );

  /** Após qualquer mutação bem-sucedida, recarrega a listagem respeitando o filtro atual. */
  reloadAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        UsersApiActions.createUserSuccess,
        UsersApiActions.updateUserSuccess,
        UsersApiActions.deleteUserSuccess,
        UsersApiActions.updateStatusSuccess
      ),
      map(() => UsersPageActions.reload())
    )
  );
}
