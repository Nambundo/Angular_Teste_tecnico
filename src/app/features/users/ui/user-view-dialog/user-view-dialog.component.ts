import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  getUserInitials,
  PHONE_TYPES,
  USER_ROLES,
  USER_STATUSES,
  User,
} from '../../../../core/models/user.model';

export interface UserViewDialogData {
  user: User;
}

@Component({
  selector: 'app-user-view-dialog',
  standalone: true,
  imports: [MatDialogModule, MatIconModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-view-dialog.component.html',
  styleUrl: './user-view-dialog.component.scss',
})
export class UserViewDialogComponent {
  readonly user: User;
  readonly initials: string;

  constructor(@Inject(MAT_DIALOG_DATA) data: UserViewDialogData) {
    this.user = data.user;
    this.initials = getUserInitials(this.user.name);
  }

  get roleLabel(): string {
    return USER_ROLES.find((r) => r.value === this.user.role)?.label ?? this.user.role;
  }

  get statusLabel(): string {
    return USER_STATUSES.find((s) => s.value === this.user.status)?.label ?? this.user.status;
  }

  get phoneTypeLabel(): string {
    return PHONE_TYPES.find((t) => t.value === this.user.phoneType)?.label ?? this.user.phoneType;
  }

  formatDate(value: string | null): string {
    if (!value) return '—';
    const date = new Date(value);
    return `${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }
}
