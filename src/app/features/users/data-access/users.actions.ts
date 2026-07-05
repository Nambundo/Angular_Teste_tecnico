import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User, UserFormValue, UserStatus } from '../../../core/models/user.model';

/** Ações disparadas pela UI, representando a intenção do usuário. */
export const UsersPageActions = createActionGroup({
  source: 'Users Page',
  events: {
    'Load Users': emptyProps(),
    Search: props<{ term: string }>(),
    Reload: emptyProps(),
    'Create User': props<{ value: UserFormValue }>(),
    'Update User': props<{ id: string; value: UserFormValue }>(),
    'Update Status': props<{ id: string; status: UserStatus }>(),
    'Delete User': props<{ id: string }>(),
  },
});

/** Ações que representam o resultado de chamadas assíncronas à API mockada. */
export const UsersApiActions = createActionGroup({
  source: 'Users API',
  events: {
    'Load Users Success': props<{ users: User[] }>(),
    'Load Users Failure': props<{ error: string }>(),
    'Create User Success': props<{ user: User }>(),
    'Create User Failure': props<{ error: string }>(),
    'Update User Success': props<{ user: User }>(),
    'Update User Failure': props<{ error: string }>(),
    'Update Status Success': props<{ user: User }>(),
    'Update Status Failure': props<{ error: string }>(),
    'Delete User Success': props<{ id: string }>(),
    'Delete User Failure': props<{ error: string }>(),
  },
});
