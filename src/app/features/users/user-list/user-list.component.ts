import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, take } from 'rxjs/operators';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { getUserInitials, User } from '../../../core/models/user.model';
import { ThemeService } from '../../../core/theme/theme.service';
import { UsersFacade } from '../data-access/users.facade';
import { UserTableRowComponent } from '../ui/user-table-row/user-table-row.component';
import { UserStatsComponent } from '../ui/user-stats/user-stats.component';
import { UserFormDialogComponent, UserFormDialogData } from '../user-form-dialog/user-form-dialog.component';
import { UserViewDialogComponent, UserViewDialogData } from '../ui/user-view-dialog/user-view-dialog.component';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';

type SortColumn = 'name' | 'email' | 'phone' | 'status';
type SortDirection = 'asc' | 'desc';

interface NotificationEntry {
  id: string;
  message: string;
  time: string;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
    MatSelectModule,
    UserTableRowComponent,
    UserStatsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent {
  private readonly facade = inject(UsersFacade);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly theme = inject(ThemeService);

  // ----- Estado do domínio (NgRx via facade), exposto como Signals -----
  readonly users = this.facade.users;
  readonly loading = this.facade.loading;
  readonly error = this.facade.error;
  readonly isEmpty = this.facade.isEmpty;
  readonly statusUpdatingId = this.facade.statusUpdatingId;
  readonly deletingId = this.facade.deletingId;

  // ----- Estado local de UI (Signals) -----
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly sortColumn = signal<SortColumn>('name');
  readonly sortDirection = signal<SortDirection>('asc');
  readonly pageIndex = signal(0);
  readonly pageSize = signal<number>(PAGE_SIZE_OPTIONS[0]);
  readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  // ----- Notificações (geradas localmente a partir das ações do usuário) -----
  readonly notifications = signal<NotificationEntry[]>([]);
  readonly unreadCount = signal(0);

  // ----- Estado derivado (Signals computados) -----
  readonly sortedUsers = computed(() => {
    const list = [...this.users()];
    const column = this.sortColumn();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return list.sort((a, b) => this.compareUsers(a, b, column) * direction);
  });

  readonly totalItems = computed(() => this.sortedUsers().length);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalItems() / this.pageSize())));
  readonly currentPageIndex = computed(() => Math.min(this.pageIndex(), this.totalPages() - 1));

  readonly paginatedUsers = computed(() => {
    const start = this.currentPageIndex() * this.pageSize();
    return this.sortedUsers().slice(start, start + this.pageSize());
  });

  readonly rangeLabel = computed(() => {
    const total = this.totalItems();
    if (total === 0) return '0-0 de 0';
    const start = this.currentPageIndex() * this.pageSize() + 1;
    const end = Math.min(start + this.pageSize() - 1, total);
    return `${start}-${end} de ${total}`;
  });

  readonly totalUsers = computed(() => this.users().length);
  readonly activeUsers = computed(() => this.users().filter((u) => u.status === 'ATIVO').length);
  readonly lastAccessLabel = computed(() => {
    const timestamps = this.users()
      .map((u) => u.lastAccess)
      .filter((v): v is string => !!v);
    if (timestamps.length === 0) return '—';
    const latest = timestamps.reduce((a, b) => (new Date(a) > new Date(b) ? a : b));
    return this.formatRelative(latest);
  });

  constructor() {
    this.facade.loadUsers();

    // Filtro por nome com debounce de 300ms (RxJS), evitando disparar uma
    // ação/requisição a cada tecla digitada.
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((term) => {
        this.pageIndex.set(0);
        this.facade.search(term);
      });
  }

  onRetry(): void {
    this.facade.reload();
  }

  toggleSort(column: SortColumn): void {
    if (this.sortColumn() === column) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.pageIndex.set(0);
  }

  goToPage(index: number): void {
    this.pageIndex.set(Math.max(0, Math.min(index, this.totalPages() - 1)));
  }

  openCreateDialog(): void {
    this.openFormDialog(null);
  }

  openEditDialog(user: User): void {
    this.openFormDialog(user);
  }

  openViewDialog(user: User): void {
    this.dialog.open<UserViewDialogComponent, UserViewDialogData>(UserViewDialogComponent, {
      width: '620px',
      maxWidth: '95vw',
      data: { user },
    });
  }

  onStatusChange(event: { user: User; status: User['status'] }): void {
    this.facade.updateStatus(event.user.id, event.status).subscribe({
      next: () => {
        this.snackBar.open(`Status de ${event.user.name} atualizado.`, 'OK', { duration: 3000 });
        this.pushNotification(`Status de ${event.user.name} alterado para ${this.statusLabel(event.status)}.`);
      },
      error: (err: Error) =>
        this.snackBar.open(err.message ?? 'Erro ao atualizar status.', 'OK', { duration: 4000 }),
    });
  }

  onDelete(user: User): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '360px',
        data: {
          title: 'Excluir usuário',
          message: `Tem certeza de que deseja excluir "${user.name}"? Essa ação não pode ser desfeita.`,
          confirmLabel: 'Excluir',
          danger: true,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.facade.deleteUser(user.id).subscribe({
          next: () => {
            this.snackBar.open('Usuário excluído com sucesso.', 'OK', { duration: 3000 });
            this.pushNotification(`Usuário ${user.name} foi excluído.`);
          },
          error: (err: Error) =>
            this.snackBar.open(err.message ?? 'Erro ao excluir usuário.', 'OK', { duration: 4000 }),
        });
      });
  }

  initials(user: User): string {
    return getUserInitials(user.name);
  }

  trackByUserId(_index: number, user: User): string {
    return user.id;
  }

  private openFormDialog(user: User | null): void {
    const isEdit = !!user;
    const dialogRef = this.dialog.open<UserFormDialogComponent, UserFormDialogData, User | undefined>(
      UserFormDialogComponent,
      {
        width: '560px',
        maxWidth: '95vw',
        autoFocus: 'first-heading',
        data: { user },
      }
    );

    dialogRef
      .afterClosed()
      .pipe(take(1))
      .subscribe((result) => {
        if (!result) return;
        this.pushNotification(
          isEdit ? `Usuário ${result.name} atualizado com sucesso.` : `Usuário ${result.name} criado com sucesso.`
        );
      });
  }

  onNotificationsOpened(): void {
    this.unreadCount.set(0);
  }

  private pushNotification(message: string): void {
    const entry: NotificationEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      message,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };
    this.notifications.update((list) => [entry, ...list].slice(0, 20));
    this.unreadCount.update((count) => count + 1);
  }

  private statusLabel(status: User['status']): string {
    const labels: Record<User['status'], string> = {
      ATIVO: 'Ativo',
      INATIVO: 'Inativo',
      PENDENTE: 'Pendente',
      BLOQUEADO: 'Bloqueado',
    };
    return labels[status];
  }

  private compareUsers(a: User, b: User, column: SortColumn): number {
    switch (column) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'email':
        return a.email.localeCompare(b.email);
      case 'phone':
        return a.phone.localeCompare(b.phone);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  }

  private formatRelative(iso: string): string {
    const date = new Date(iso);
    const now = new Date();
    const isSameDay = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    if (isSameDay) return `Hoje, ${time}`;

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return `Ontem, ${time}`;

    return date.toLocaleDateString('pt-BR');
  }
}
