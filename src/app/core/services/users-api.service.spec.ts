import { TestBed } from '@angular/core/testing';
import { UsersApiService } from './users-api.service';
import { UserFormValue } from '../models/user.model';

describe('UsersApiService', () => {
  let service: UsersApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsersApiService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve retornar a lista inicial de usuários', (done) => {
    service.getUsers().subscribe((users) => {
      expect(users.length).toBeGreaterThan(0);
      expect(users.some((u) => u.name === 'Giana Sandrini')).toBe(true);
      done();
    });
  });

  it('deve filtrar usuários por nome (case-insensitive)', (done) => {
    service.getUsers('giana').subscribe((users) => {
      expect(users.length).toBe(1);
      expect(users[0].name).toBe('Giana Sandrini');
      done();
    });
  });

  it('deve retornar lista vazia quando nenhum nome corresponder', (done) => {
    service.getUsers('inexistente-xyz').subscribe((users) => {
      expect(users).toEqual([]);
      done();
    });
  });

  it('deve simular uma falha de rede ao buscar por "erro"', (done) => {
    service.getUsers('erro').subscribe({
      next: () => fail('não deveria emitir sucesso'),
      error: (err: Error) => {
        expect(err.message).toContain('Falha ao carregar usuários');
        done();
      },
    });
  });

  it('deve criar um novo usuário como PENDENTE e incluí-lo na listagem', (done) => {
    const value: UserFormValue = {
      email: 'novo@teste.com',
      name: 'Usuário Teste',
      cpf: '390.533.447-05',
      phone: '(35) 99999-1234',
      phoneType: 'CELULAR',
    };

    service.createUser(value).subscribe((created) => {
      expect(created.id).toBeTruthy();
      expect(created.name).toBe('Usuário Teste');
      expect(created.status).toBe('PENDENTE');
      expect(created.lastAccess).toBeNull();

      service.getUsers().subscribe((users) => {
        expect(users.some((u) => u.id === created.id)).toBe(true);
        done();
      });
    });
  });

  it('deve atualizar os dados de um usuário existente preservando status e perfil', (done) => {
    service.getUsers().subscribe((users) => {
      const target = users[0];
      const updatedValue: UserFormValue = {
        email: 'atualizado@teste.com',
        name: 'Nome Atualizado',
        cpf: target.cpf,
        phone: target.phone,
        phoneType: target.phoneType,
      };

      service.updateUser(target.id, updatedValue).subscribe((updated) => {
        expect(updated.id).toBe(target.id);
        expect(updated.name).toBe('Nome Atualizado');
        expect(updated.status).toBe(target.status);
        done();
      });
    });
  });

  it('deve retornar erro ao tentar atualizar um usuário inexistente', (done) => {
    service
      .updateUser('id-invalido', {
        email: 'x@x.com',
        name: 'X',
        cpf: '000',
        phone: '000',
        phoneType: 'CELULAR',
      })
      .subscribe({
        next: () => fail('não deveria emitir sucesso'),
        error: (err: Error) => {
          expect(err.message).toContain('não encontrado');
          done();
        },
      });
  });

  it('deve atualizar o status de um usuário', (done) => {
    service.getUsers().subscribe((users) => {
      const target = users[0];
      service.updateStatus(target.id, 'BLOQUEADO').subscribe((updated) => {
        expect(updated.status).toBe('BLOQUEADO');
        done();
      });
    });
  });

  it('deve retornar erro ao atualizar status de usuário inexistente', (done) => {
    service.updateStatus('id-invalido', 'ATIVO').subscribe({
      next: () => fail('não deveria emitir sucesso'),
      error: (err: Error) => {
        expect(err.message).toContain('não encontrado');
        done();
      },
    });
  });

  it('deve excluir um usuário existente', (done) => {
    service.getUsers().subscribe((users) => {
      const target = users[0];
      service.deleteUser(target.id).subscribe((id) => {
        expect(id).toBe(target.id);

        service.getUsers().subscribe((remaining) => {
          expect(remaining.some((u) => u.id === target.id)).toBe(false);
          done();
        });
      });
    });
  });

  it('deve retornar erro ao excluir usuário inexistente', (done) => {
    service.deleteUser('id-invalido').subscribe({
      next: () => fail('não deveria emitir sucesso'),
      error: (err: Error) => {
        expect(err.message).toContain('não encontrado');
        done();
      },
    });
  });
});
