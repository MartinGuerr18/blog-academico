import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse, User } from '../models/blog.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  private readonly _user = signal<User | null>(this.cargarUsuarioGuardado());
  private readonly _token = signal<string | null>(localStorage.getItem('blog_token'));

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token()));
  readonly isAdmin = computed(() => this._user()?.perfil?.nombre === 'administrador');

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap((res) => {
          localStorage.setItem('blog_token', res.access_token);
          localStorage.setItem('blog_user', JSON.stringify(res.user));
          this._token.set(res.access_token);
          this._user.set(res.user);
        })
      );
  }

  me(): Observable<{ user: User }> {
    return this.http.get<{ user: User }>(`${this.apiUrl}/me`).pipe(
      tap((res) => {
        localStorage.setItem('blog_user', JSON.stringify(res.user));
        this._user.set(res.user);
      })
    );
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => this.limpiarSesion())
    );
  }

  limpiarSesion(): void {
    localStorage.removeItem('blog_token');
    localStorage.removeItem('blog_user');
    this._token.set(null);
    this._user.set(null);
  }

  private cargarUsuarioGuardado(): User | null {
    const raw = localStorage.getItem('blog_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}