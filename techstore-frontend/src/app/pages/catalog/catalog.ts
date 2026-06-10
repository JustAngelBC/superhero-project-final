import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Hero, HeroUniverse } from '../../models/hero';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { HeroesService } from '../../services/heroes.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-catalog',
  imports: [RouterLink],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss'
})
export class CatalogPage {
  private heroesService = inject(HeroesService);
  private favoritesService = inject(FavoritesService);
  private cart = inject(CartService);
  private notify = inject(NotifyService);
  auth = inject(AuthService);

  heroes = signal<Hero[]>([]);
  universes = signal<HeroUniverse[]>([]);
  selectedUniverse = signal('');
  search = signal('');
  loading = signal(false);
  status = signal('Cargando heroes...');

  ngOnInit() {
    this.heroesService.getUniverses().subscribe({ next: (universes) => this.universes.set(universes) });
    this.loadHeroes();
  }

  loadHeroes() {
    this.loading.set(true);
    this.status.set('Cargando heroes...');

    this.heroesService.getHeroes({ search: this.search(), universe: this.selectedUniverse() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (heroes) => {
          this.heroes.set(heroes);
          this.status.set(heroes.length ? `${heroes.length} heroes disponibles en el catalogo.` : 'No encontramos heroes con ese filtro.');
        },
        error: () => {
          this.heroes.set([]);
          this.status.set('No se pudo cargar el catalogo en este momento.');
          this.notify.show('Error cargando catalogo.', 'error');
        }
      });
  }

  setSearch(value: string) {
    this.search.set(value.trim());
    this.loadHeroes();
  }

  setUniverse(universe: string) {
    this.selectedUniverse.set(universe);
    this.loadHeroes();
  }

  addToCart(hero: Hero) {
    if (!this.auth.isAuthenticated()) {
      this.notify.show('Crea una cuenta o inicia sesion para agregar heroes al carrito.', 'info');
      return;
    }

    this.cart.addItem(hero.id, 1).subscribe({
      next: () => this.notify.show(`${hero.nombre} agregado al carrito.`, 'success'),
      error: (error) => this.notify.show(error.error?.error || 'No se pudo agregar al carrito.', 'error')
    });
  }

  addToFavorites(hero: Hero) {
    if (!this.auth.isAuthenticated()) {
      this.notify.show('Inicia sesion para guardar favoritos.', 'info');
      return;
    }

    this.favoritesService.addFavorite(hero.id).subscribe({
      next: (response) => this.notify.show(response.message || `${hero.nombre} agregado a favoritos.`, 'success'),
      error: (error) => this.notify.show(error.error?.error || 'No se pudo agregar a favoritos.', 'error')
    });
  }

  imageUrl(hero: Hero) {
    return this.heroesService.imageUrl(hero.imagen_url);
  }
}
