import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Hero, HeroUniverse } from '../models/hero';

interface HeroFilters {
  search?: string;
  universe?: string;
}

@Injectable({ providedIn: 'root' })
export class HeroesService {
  private http = inject(HttpClient);
  private apiUrl = '/api/heroes';

  getUniverses(): Observable<HeroUniverse[]> {
    return this.http.get<HeroUniverse[]>(`${this.apiUrl}/universes`);
  }

  getHeroes(filters: HeroFilters = {}): Observable<Hero[]> {
    let params = new HttpParams();

    if (filters.search) {
      params = params.set('search', filters.search);
    }

    if (filters.universe) {
      params = params.set('universe', filters.universe);
    }

    return this.http.get<Hero[]>(this.apiUrl, { params });
  }

  getHero(slug: string): Observable<Hero> {
    return this.http.get<Hero>(`${this.apiUrl}/${slug}`);
  }

  imageUrl(imageUrl: string | null | undefined): string {
    if (!imageUrl) {
      return '/images/Placeholder.png';
    }

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('/')) {
      return imageUrl;
    }

    return `/images/${imageUrl}`;
  }
}
