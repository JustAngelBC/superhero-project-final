import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { AuthUser, LoginResponse, RegisterResponse } from '../models/auth';

const tokenKey = 'superhero_project_token';
const userKey = 'superhero_project_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = '/api/auth';

  token = signal<string | null>(localStorage.getItem(tokenKey));
  user = signal<AuthUser | null>(this.readUser());
  isAuthenticated = computed(() => Boolean(this.token() && this.user()));

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response) => this.saveSession(response.token, response.user))
    );
  }

  register(name: string, email: string, password: string) {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, { name, email, password });
  }

  logout() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    this.token.set(null);
    this.user.set(null);
  }

  private saveSession(token: string, user: AuthUser) {
    localStorage.setItem(tokenKey, token);
    localStorage.setItem(userKey, JSON.stringify(user));
    this.token.set(token);
    this.user.set(user);
  }

  private readUser(): AuthUser | null {
    const rawUser = localStorage.getItem(userKey);

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as AuthUser;
    } catch {
      localStorage.removeItem(userKey);
      return null;
    }
  }
}
