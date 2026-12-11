import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { api } from '../../main';

const TOKEN_KEY = 'auth:token';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);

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
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get isLoggedIn(): boolean {
    const token = this.token;
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return !payload.exp || payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  private saveToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }
}
