import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { USER_STATUSES, UserStatus } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-status-badge',
  standalone: true,
  imports: [MatMenuModule, MatIconModule, MatProgressSpinnerModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-status-badge.component.html',
  styleUrl: './user-status-badge.component.scss',
})
export class UserStatusBadgeComponent {
  @Input({ required: true }) status!: UserStatus;
  @Input() updating = false;
  @Output() statusChange = new EventEmitter<UserStatus>();

  readonly statuses = USER_STATUSES;

  get statusLabel(): string {
    return this.statuses.find((s) => s.value === this.status)?.label ?? this.status;
  }

  select(status: UserStatus): void {
    if (status !== this.status) {
      this.statusChange.emit(status);
    }
  }
}
