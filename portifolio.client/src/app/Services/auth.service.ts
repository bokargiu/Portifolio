import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { api } from '../../main';

const TOKEN_KEY = 'auth:token';

interface TokenPayload {
  exp?: number;
  unique_name?: string;
  name?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

  private readonly payload = signal<TokenPayload | null>(this.readValidPayload());

  /** true enquanto houver um token salvo e ainda não expirado */
  readonly isLoggedIn = computed(() => this.payload() !== null);
  /** Nome do usuário logado, lido do token */
  readonly userName = computed(() => this.payload()?.unique_name ?? this.payload()?.name ?? '');

  /** A API devolve o JWT como texto puro */
  login(nameOrEmail: string, password: string): Observable<string> {
    return this.http
      .post(`${api}User/login`, { nameOrEmail, password }, { responseType: 'text' })
      .pipe(tap(token => this.saveToken(token)));
  }

  register(name: string, email: string, password: string): Observable<string> {
    return this.http
      .post(`${api}User`, { name, email, password }, { responseType: 'text' })
      .pipe(tap(token => this.saveToken(token)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.payload.set(null);
  }

  get token(): string | null {
    return this.isLoggedIn() ? localStorage.getItem(TOKEN_KEY) : null;
  }

  private saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.payload.set(this.readValidPayload());
  }

  private readValidPayload(): TokenPayload | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        Array.from(atob(base64), c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
      );
      const payload: TokenPayload = JSON.parse(json);
      if (payload.exp && payload.exp * 1000 <= Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return payload;
    } catch {
      return null;
    }
  }
}
