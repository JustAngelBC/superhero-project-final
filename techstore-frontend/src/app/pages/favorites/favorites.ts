import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Hero } from '../../models/hero';
import { FavoritesService } from '../../services/favorites.service';
import { HeroesService } from '../../services/heroes.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-favorites',
  imports: [RouterLink],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss'
})
export class FavoritesPage {
  private favoritesService = inject(FavoritesService);
  private heroesService = inject(HeroesService);
  private notify = inject(NotifyService);

  heroes = signal<Hero[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadFavorites();
  }

  loadFavorites() {
    this.loading.set(true);

    this.favoritesService.getFavorites().subscribe({
      next: (heroes) => {
        this.heroes.set(heroes);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.show('No se pudieron cargar tus favoritos.', 'error');
      }
    });
  }

  removeFavorite(hero: Hero) {
    this.favoritesService.removeFavorite(hero.id).subscribe({
      next: (response) => {
        this.notify.show(response.message || 'Heroe eliminado de favoritos.', 'success');
        this.loadFavorites();
      },
      error: (error) => this.notify.show(error.error?.error || 'No se pudo eliminar el favorito.', 'error')
    });
  }

  imageUrl(hero: Hero) {
    return this.heroesService.imageUrl(hero.imagen_url);
  }
}
