import { User } from '../../../core/models/user.model';

export interface UsersState {
  users: User[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  saving: boolean;
  savingError: string | null;
  statusUpdatingId: string | null;
  deletingId: string | null;
  deleteError: string | null;
}

export const initialUsersState: UsersState = {
  users: [],
  loading: false,
  error: null,
  searchTerm: '',
  saving: false,
  savingError: null,
  statusUpdatingId: null,
  deletingId: null,
  deleteError: null,
};
