import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { getUserInitials, PHONE_TYPES, User, UserStatus } from '../../../../core/models/user.model';
import { UserStatusBadgeComponent } from '../user-status-badge/user-status-badge.component';

@Component({
  // Seletor de atributo: o host continua sendo o <tr> declarado no template pai,
  // e este componente só injeta as <td> como conteúdo — mantendo uma tabela semântica válida.
  selector: 'tr[app-user-row]',
  standalone: true,
  imports: [
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    UserStatusBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-table-row.component.html',
  styleUrl: './user-table-row.component.scss',
})
export class UserTableRowComponent {
  @Input({ required: true }) user!: User;
  @Input() statusUpdating = false;
  @Input() deleting = false;

  @Output() view = new EventEmitter<User>();
  @Output() edit = new EventEmitter<User>();
  @Output() remove = new EventEmitter<User>();
  @Output() statusChange = new EventEmitter<{ user: User; status: UserStatus }>();

  readonly initials = () => getUserInitials(this.user.name);

  phoneTypeLabel(): string {
    return PHONE_TYPES.find((t) => t.value === this.user.phoneType)?.label ?? this.user.phoneType;
  }

  onStatusChange(status: UserStatus): void {
    this.statusChange.emit({ user: this.user, status });
  }
}
