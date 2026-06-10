import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Order } from '../../models/order';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { NotifyService } from '../../services/notify.service';
import { OrdersService } from '../../services/orders.service';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class CheckoutPage {
  private fb = inject(FormBuilder);
  private orders = inject(OrdersService);
  private notify = inject(NotifyService);
  auth = inject(AuthService);
  cart = inject(CartService);

  saving = signal(false);
  completedOrder = signal<Order | null>(null);

  form = this.fb.nonNullable.group({
    customerName: [this.auth.user()?.name || '', [Validators.required, Validators.minLength(3)]],
    email: [this.auth.user()?.email || '', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(6)]],
    address: ['', [Validators.required, Validators.minLength(8)]],
    city: ['', [Validators.required]],
    postalCode: ['', [Validators.required, Validators.minLength(4)]],
    paymentMethod: ['card', [Validators.required]]
  });

  ngOnInit() {
    this.cart.loadCart().subscribe({ error: () => this.notify.show('No se pudo cargar el carrito.', 'error') });
  }

  isInvalid(field: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  fieldError(field: keyof typeof this.form.controls): string {
    const control = this.form.controls[field];

    if (control.hasError('required')) {
      return 'Este campo es obligatorio.';
    }

    if (control.hasError('email')) {
      return 'Ingresa un correo valido.';
    }

    if (control.hasError('minlength')) {
      const requiredLength = control.errors?.['minlength']?.requiredLength;
      return `Debe tener al menos ${requiredLength} caracteres.`;
    }

    return 'Revisa este dato.';
  }

  submit() {
    if (!this.cart.cart()?.items.length) {
      this.notify.show('Tu carrito esta vacio.', 'info');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.show('Completa los datos de envio y pago.', 'error');
      return;
    }

    this.saving.set(true);
    this.orders.checkout(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.completedOrder.set(response.order);
        this.cart.resetLocal();
        this.notify.show(response.message, 'success');
        this.saving.set(false);
      },
      error: (error) => {
        this.notify.show(error.error?.error || 'No se pudo completar el checkout.', 'error');
        this.saving.set(false);
      }
    });
  }
}
