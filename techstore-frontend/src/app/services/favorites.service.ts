import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Hero } from '../models/hero';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private http = inject(HttpClient);
  private apiUrl = '/api/heroes/favorites';

  getFavorites(): Observable<Hero[]> {
    return this.http.get<Hero[]>(this.apiUrl);
  }

  addFavorite(heroId: number): Observable<{ message?: string; error?: string }> {
    return this.http.post<{ message?: string; error?: string }>(this.apiUrl, { heroId });
  }

  removeFavorite(heroId: number): Observable<{ message?: string; error?: string }> {
    return this.http.delete<{ message?: string; error?: string }>(`${this.apiUrl}/${heroId}`);
  }
}
