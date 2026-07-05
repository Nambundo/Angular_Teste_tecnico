import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="confirm-dialog">
      <div class="confirm-dialog__icon" [class.confirm-dialog__icon--danger]="data.danger">
        <mat-icon>{{ data.danger ? 'warning' : 'help_outline' }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>{{ data.message }}</mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button mat-dialog-close type="button">
          {{ data.cancelLabel ?? 'Cancelar' }}
        </button>
        <button
          mat-flat-button
          type="button"
          [color]="data.danger ? 'warn' : 'primary'"
          [mat-dialog-close]="true"
        >
          {{ data.confirmLabel ?? 'Confirmar' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .confirm-dialog {
        min-width: 280px;
        max-width: 380px;
        text-align: center;
      }
      .confirm-dialog__icon {
        width: 48px;
        height: 48px;
        margin: 4px auto 8px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--stat-blue-bg);
        color: var(--stat-blue-fg);
      }
      .confirm-dialog__icon--danger {
        background: var(--status-bloqueado-bg);
        color: var(--danger);
      }
      h2 {
        margin: 0 0 4px;
      }
      mat-dialog-content {
        color: var(--text-secondary);
        font-size: 0.9rem;
      }
      mat-dialog-actions {
        justify-content: center !important;
        margin-top: 12px;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData) {}
}
