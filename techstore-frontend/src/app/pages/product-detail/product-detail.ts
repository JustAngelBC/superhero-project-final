import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Hero } from '../../models/hero';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { HeroesService } from '../../services/heroes.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-hero-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss'
})
export class HeroDetailPage {
  private route = inject(ActivatedRoute);
  private heroesService = inject(HeroesService);
  private favoritesService = inject(FavoritesService);
  private cart = inject(CartService);
  private notify = inject(NotifyService);
  auth = inject(AuthService);

  hero = signal<Hero | null>(null);
  quantity = signal(1);
  loading = signal(true);

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug') || '';

    this.heroesService.getHero(slug).subscribe({
      next: (hero) => {
        this.hero.set(hero);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.show('Heroe no encontrado.', 'error');
      }
    });
  }

  changeQuantity(delta: number) {
    const hero = this.hero();
    const nextQuantity = Math.max(1, Math.min(hero?.stock || 1, this.quantity() + delta));
    this.quantity.set(nextQuantity);
  }

  addToCart() {
    const hero = this.hero();

    if (!hero) {
      return;
    }

    if (!this.auth.isAuthenticated()) {
      this.notify.show('Inicia sesion para agregar este heroe.', 'info');
      return;
    }

    this.cart.addItem(hero.id, this.quantity()).subscribe({
      next: () => this.notify.show('Heroe agregado al carrito.', 'success'),
      error: (error) => this.notify.show(error.error?.error || 'No se pudo agregar al carrito.', 'error')
    });
  }

  addToFavorites() {
    const hero = this.hero();

    if (!hero) {
      return;
    }

    if (!this.auth.isAuthenticated()) {
      this.notify.show('Inicia sesion para guardar favoritos.', 'info');
      return;
    }

    this.favoritesService.addFavorite(hero.id).subscribe({
      next: (response) => this.notify.show(response.message || 'Heroe agregado a favoritos.', 'success'),
      error: (error) => this.notify.show(error.error?.error || 'No se pudo agregar a favoritos.', 'error')
    });
  }

  imageUrl(hero: Hero) {
    return this.heroesService.imageUrl(hero.imagen_url);
  }
}
