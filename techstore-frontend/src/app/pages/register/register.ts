import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  loading = signal(false);
  message = signal('');
  isError = signal(false);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message.set('Completa todos los campos. La contraseña debe tener 8 caracteres.');
      this.isError.set(true);
      return;
    }

    this.loading.set(true);
    const { name, email, password } = this.form.getRawValue();

    this.auth.register(name, email, password).subscribe({
      next: () => {
        this.message.set('Cuenta creada. Ahora inicia sesion para comprar.');
        this.isError.set(false);
        this.loading.set(false);
        this.form.reset();
      },
      error: (error) => {
        this.message.set(error.error?.error || 'No se pudo registrar la cuenta.');
        this.isError.set(true);
        this.loading.set(false);
      }
    });
  }
}
