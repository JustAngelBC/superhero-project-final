import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { HeroesService } from '../../services/heroes.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartPage {
  cart = inject(CartService);
  private heroesService = inject(HeroesService);
  private notify = inject(NotifyService);
  loading = signal(false);

  ngOnInit() {
    this.loading.set(true);
    this.cart.loadCart().subscribe({
      next: () => this.loading.set(false),
      error: () => {
        this.loading.set(false);
        this.notify.show('No se pudo cargar el carrito.', 'error');
      }
    });
  }

  update(heroId: number, quantity: number) {
    this.cart.updateItem(heroId, quantity).subscribe({
      error: (error) => this.notify.show(error.error?.error || 'No se pudo actualizar.', 'error')
    });
  }

  remove(heroId: number) {
    this.cart.removeItem(heroId).subscribe({
      next: () => this.notify.show('Heroe eliminado del carrito.', 'success'),
      error: () => this.notify.show('No se pudo eliminar el heroe.', 'error')
    });
  }

  imageUrl(imageUrl: string) {
    return this.heroesService.imageUrl(imageUrl);
  }
}
