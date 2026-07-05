import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User, UserFormValue, UserStatus } from '../models/user.model';

/**
 * Serviço de acesso a dados (data-access) que simula uma API real.
 * Os dados vivem em memória, com latência artificial e a possibilidade
 * de simular falhas de rede (buscando por "erro"), útil para demonstrar
 * o estado de erro da listagem sem depender de um backend de verdade.
 */
@Injectable({ providedIn: 'root' })
export class UsersApiService {
  private readonly latencyMs = 500;

  private users: User[] = [
    {
      id: this.generateId(),
      name: 'Giana Sandrini',
      email: 'giana@attornatus.com.br',
      cpf: '111.444.777-35',
      phone: '(11) 99999-9999',
      phoneType: 'CELULAR',
      status: 'ATIVO',
      role: 'ADMINISTRADOR',
      lastAccess: new Date().toISOString(),
      createdAt: '2026-07-01T09:15:00.000Z',
    },
    {
      id: this.generateId(),
      name: 'Carlos Eduardo Lima',
      email: 'carlos.lima@attornatus.com.br',
      cpf: '529.982.247-25',
      phone: '(35) 3471-2020',
      phoneType: 'RESIDENCIAL',
      status: 'ATIVO',
      role: 'USUARIO',
      lastAccess: '2026-06-28T14:32:00.000Z',
      createdAt: '2026-05-14T11:00:00.000Z',
    },
    {
      id: this.generateId(),
      name: 'Fernanda Costa Ribeiro',
      email: 'fernanda.ribeiro@attornatus.com.br',
      cpf: '390.533.447-05',
      phone: '(35) 98888-7654',
      phoneType: 'COMERCIAL',
      status: 'PENDENTE',
      role: 'USUARIO',
      lastAccess: null,
      createdAt: '2026-06-30T08:20:00.000Z',
    },
    {
      id: this.generateId(),
      name: 'Ricardo Nogueira Alves',
      email: 'ricardo.alves@attornatus.com.br',
      cpf: '287.936.550-27',
      phone: '(35) 99777-1122',
      phoneType: 'CELULAR',
      status: 'BLOQUEADO',
      role: 'USUARIO',
      lastAccess: '2026-04-02T10:00:00.000Z',
      createdAt: '2026-02-10T09:00:00.000Z',
    },
    {
      id: this.generateId(),
      name: 'Juliana Prado Martins',
      email: 'juliana.martins@attornatus.com.br',
      cpf: '154.223.680-91',
      phone: '(35) 3421-5566',
      phoneType: 'COMERCIAL',
      status: 'INATIVO',
      role: 'USUARIO',
      lastAccess: '2026-01-20T16:45:00.000Z',
      createdAt: '2025-11-05T13:30:00.000Z',
    },
  ];

  /** Busca usuários, opcionalmente filtrando por nome (case-insensitive). */
  getUsers(search = ''): Observable<User[]> {
    if (search.trim().toLowerCase() === 'erro') {
      return throwError(() => new Error('Falha ao carregar usuários. Tente novamente.')).pipe(
        delay(this.latencyMs)
      );
    }

    const term = search.trim().toLowerCase();
    const result = term
      ? this.users.filter((user) => user.name.toLowerCase().includes(term))
      : [...this.users];

    return of(result).pipe(delay(this.latencyMs));
  }

  getUserById(id: string): Observable<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      return throwError(() => new Error('Usuário não encontrado.')).pipe(delay(this.latencyMs));
    }
    return of(user).pipe(delay(this.latencyMs));
  }

  createUser(value: UserFormValue): Observable<User> {
    const newUser: User = {
      id: this.generateId(),
      ...value,
      status: 'PENDENTE',
      role: 'USUARIO',
      lastAccess: null,
      createdAt: new Date().toISOString(),
    };
    this.users = [newUser, ...this.users];
    return of(newUser).pipe(delay(this.latencyMs));
  }

  updateUser(id: string, value: UserFormValue): Observable<User> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      return throwError(() => new Error('Usuário não encontrado.')).pipe(delay(this.latencyMs));
    }
    const updated: User = { ...this.users[index], ...value };
    this.users = [...this.users.slice(0, index), updated, ...this.users.slice(index + 1)];
    return of(updated).pipe(delay(this.latencyMs));
  }

  updateStatus(id: string, status: UserStatus): Observable<User> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      return throwError(() => new Error('Usuário não encontrado.')).pipe(delay(this.latencyMs));
    }
    const updated: User = { ...this.users[index], status };
    this.users = [...this.users.slice(0, index), updated, ...this.users.slice(index + 1)];
    return of(updated).pipe(delay(300));
  }

  deleteUser(id: string): Observable<string> {
    const exists = this.users.some((u) => u.id === id);
    if (!exists) {
      return throwError(() => new Error('Usuário não encontrado.')).pipe(delay(this.latencyMs));
    }
    this.users = this.users.filter((u) => u.id !== id);
    return of(id).pipe(delay(this.latencyMs));
  }

  private generateId(): string {
    return Math.random().toString(36).slice(2, 10);
  }
}
