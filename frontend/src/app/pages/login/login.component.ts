import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="card" style="max-width: 420px; margin: 2rem auto;">
      <h1 style="margin: 0 0 0.35rem; font-size: 1.5rem;">Iniciar sesion</h1>
      <p style="margin: 0 0 1.25rem; color: var(--muted); font-size: 0.92rem;">
        Accede al panel de autor para crear y publicar articulos.
      </p>

      @if (error()) {
        <div class="alert-error">{{ error() }}</div>
      }

      <form (ngSubmit)="entrar()" style="display: grid; gap: 1rem;">
        <div>
          <label for="email">Correo electronico</label>
          <input id="email" name="email" type="email" [(ngModel)]="email" required placeholder="martin@blog.edu" />
        </div>

        <div>
          <label for="password">Contrasena</label>
          <input id="password" name="password" type="password" [(ngModel)]="password" required placeholder="********" />
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="enviando()" style="justify-content: center;">
          {{ enviando() ? 'Verificando...' : 'Entrar' }}
        </button>
      </form>
    </div>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  entrar(): void {
    this.error.set(null);
    this.enviando.set(true);

    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigate(['/panel']);
      },
      error: (err: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(err.error?.message ?? 'Error al iniciar sesion.');
      },
    });
  }
}