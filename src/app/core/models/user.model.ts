export type PhoneType = 'CELULAR' | 'RESIDENCIAL' | 'COMERCIAL';

export type UserStatus = 'ATIVO' | 'INATIVO' | 'PENDENTE' | 'BLOQUEADO';

export type UserRole = 'ADMINISTRADOR' | 'USUARIO';

export interface User {
  id: string;
  email: string;
  name: string;
  cpf: string;
  phone: string;
  phoneType: PhoneType;
  status: UserStatus;
  role: UserRole;
  lastAccess: string | null;
  createdAt: string;
}

export type UserFormValue = Pick<User, 'email' | 'name' | 'cpf' | 'phone' | 'phoneType'>;

export const PHONE_TYPES: { value: PhoneType; label: string }[] = [
  { value: 'CELULAR', label: 'Celular' },
  { value: 'RESIDENCIAL', label: 'Residencial' },
  { value: 'COMERCIAL', label: 'Comercial' },
];

export const USER_STATUSES: { value: UserStatus; label: string }[] = [
  { value: 'ATIVO', label: 'Ativo' },
  { value: 'INATIVO', label: 'Inativo' },
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'BLOQUEADO', label: 'Bloqueado' },
];

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: 'ADMINISTRADOR', label: 'Administrador' },
  { value: 'USUARIO', label: 'Usuário' },
];

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
