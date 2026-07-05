import { Injectable, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { User, UserFormValue, UserStatus } from '../../../core/models/user.model';
import { UsersApiActions, UsersPageActions } from './users.actions';
import {
  selectDeleteError,
  selectDeletingId,
  selectError,
  selectIsEmpty,
  selectLoading,
  selectSaving,
  selectSavingError,
  selectSearchTerm,
  selectStatusUpdatingId,
  selectUsers,
} from './users.reducer';

/**
 * Camada de fachada entre a UI e o NgRx Store.
 *
 * Expõe o estado do domínio (vindo do Store) como Signals — via `toSignal` —
 * para que os componentes consumam tudo de forma reativa e "flat", sem
 * precisar lidar com Observables ou `async pipe` diretamente. O estado local
 * de UI (ordenação, paginação, diálogos abertos) continua vivendo nos
 * próprios componentes, como Signals comuns.
 */
@Injectable({ providedIn: 'root' })
export class UsersFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  readonly users = toSignal(this.store.select(selectUsers), { initialValue: [] as User[] });
  readonly loading = toSignal(this.store.select(selectLoading), { initialValue: false });
  readonly error = toSignal(this.store.select(selectError), { initialValue: null as string | null });
  readonly searchTerm = toSignal(this.store.select(selectSearchTerm), { initialValue: '' });
  readonly saving = toSignal(this.store.select(selectSaving), { initialValue: false });
  readonly savingError = toSignal(this.store.select(selectSavingError), {
    initialValue: null as string | null,
  });
  readonly statusUpdatingId = toSignal(this.store.select(selectStatusUpdatingId), {
    initialValue: null as string | null,
  });
  readonly deletingId = toSignal(this.store.select(selectDeletingId), {
    initialValue: null as string | null,
  });
  readonly deleteError = toSignal(this.store.select(selectDeleteError), {
    initialValue: null as string | null,
  });
  readonly isEmpty = toSignal(this.store.select(selectIsEmpty), { initialValue: false });

  loadUsers(): void {
    this.store.dispatch(UsersPageActions.loadUsers());
  }

  /** Dispara uma nova busca por nome. O debounce é responsabilidade da UI (RxJS no componente). */
  search(term: string): void {
    this.store.dispatch(UsersPageActions.search({ term }));
  }

  reload(): void {
    this.store.dispatch(UsersPageActions.reload());
  }

  createUser(value: UserFormValue): Observable<User> {
    this.store.dispatch(UsersPageActions.createUser({ value }));
    return this.waitFor(UsersApiActions.createUserSuccess, UsersApiActions.createUserFailure);
  }

  updateUser(id: string, value: UserFormValue): Observable<User> {
    this.store.dispatch(UsersPageActions.updateUser({ id, value }));
    return this.waitFor(UsersApiActions.updateUserSuccess, UsersApiActions.updateUserFailure);
  }

  updateStatus(id: string, status: UserStatus): Observable<User> {
    this.store.dispatch(UsersPageActions.updateStatus({ id, status }));
    return this.waitFor(UsersApiActions.updateStatusSuccess, UsersApiActions.updateStatusFailure);
  }

  deleteUser(id: string): Observable<void> {
    this.store.dispatch(UsersPageActions.deleteUser({ id }));
    return this.actions$.pipe(
      ofType(UsersApiActions.deleteUserSuccess, UsersApiActions.deleteUserFailure),
      take(1),
      switchMap((action) =>
        action.type === UsersApiActions.deleteUserSuccess.type
          ? of(undefined)
          : throwError(() => new Error(action.error))
      )
    );
  }

  /**
   * Aguarda a próxima ação de sucesso ou falha correspondente a uma mutação
   * disparada, convertendo o resultado em um Observable<User> único — como
   * se fosse a resposta HTTP da própria chamada.
   */
  private waitFor<S extends { type: string }, F extends { type: string; error: string }>(
    successAction: { type: S['type'] } & ((props: { user: User }) => S),
    failureAction: { type: F['type'] } & ((props: { error: string }) => F)
  ): Observable<User> {
    return this.actions$.pipe(
      ofType(successAction, failureAction),
      take(1),
      switchMap((action) =>
        action.type === successAction.type
          ? of((action as unknown as { user: User }).user)
          : throwError(() => new Error((action as unknown as { error: string }).error))
      )
    );
  }
}
