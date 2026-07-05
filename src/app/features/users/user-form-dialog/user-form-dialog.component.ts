import { ChangeDetectionStrategy, Component, Inject, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs/operators';
import { PHONE_TYPES, PhoneType, User } from '../../../core/models/user.model';
import { cpfValidator } from '../../../core/validators/cpf.validator';
import { phoneValidator } from '../../../core/validators/phone.validator';
import { UsersFacade } from '../data-access/users.facade';

export interface UserFormDialogData {
  user: User | null;
}

@Component({
  selector: 'app-user-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-form-dialog.component.html',
  styleUrl: './user-form-dialog.component.scss',
})
export class UserFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(UsersFacade);
  private readonly dialogRef = inject(MatDialogRef<UserFormDialogComponent>);

  readonly phoneTypes = PHONE_TYPES;
  readonly isEditMode: boolean;
  readonly submitError = signal<string | null>(null);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    name: ['', [Validators.required, Validators.minLength(3)]],
    cpf: ['', [Validators.required, cpfValidator()]],
    phone: ['', [Validators.required, phoneValidator()]],
    phoneType: ['CELULAR' as PhoneType, [Validators.required]],
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: UserFormDialogData) {
    this.isEditMode = !!data?.user;
    if (data?.user) {
      const { email, name, cpf, phone, phoneType } = data.user;
      this.form.setValue({ email, name, cpf, phone, phoneType });
    }
  }

  get email() {
    return this.form.controls.email;
  }
  get name() {
    return this.form.controls.name;
  }
  get cpf() {
    return this.form.controls.cpf;
  }
  get phone() {
    return this.form.controls.phone;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitError.set(null);
    this.saving.set(true);

    const value = this.form.getRawValue();
    const request$ =
      this.isEditMode && this.data.user
        ? this.facade.updateUser(this.data.user.id, value)
        : this.facade.createUser(value);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (user) => this.dialogRef.close(user),
      error: (err: Error) => this.submitError.set(err.message ?? 'Erro ao salvar usuário.'),
    });
  }
}
