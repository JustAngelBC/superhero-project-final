import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { CartResponse } from '../models/cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private apiUrl = '/api/cart';

  cart = signal<CartResponse | null>(null);
  itemCount = computed(() => this.cart()?.items.reduce((sum, item) => sum + item.quantity, 0) || 0);

  loadCart() {
    return this.http.get<CartResponse>(this.apiUrl).pipe(tap((cart) => this.cart.set(cart)));
  }

  addItem(heroId: number, quantity = 1) {
    return this.http.post<CartResponse>(`${this.apiUrl}/items`, { heroId, quantity }).pipe(tap((cart) => this.cart.set(cart)));
  }

  updateItem(heroId: number, quantity: number) {
    return this.http.patch<CartResponse>(`${this.apiUrl}/items/${heroId}`, { quantity }).pipe(tap((cart) => this.cart.set(cart)));
  }

  removeItem(heroId: number) {
    return this.http.delete<CartResponse>(`${this.apiUrl}/items/${heroId}`).pipe(tap((cart) => this.cart.set(cart)));
  }

  clear() {
    return this.http.delete<CartResponse>(this.apiUrl).pipe(tap((cart) => this.cart.set(cart)));
  }

  resetLocal() {
    this.cart.set(null);
  }
}
