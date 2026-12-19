import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Articulo,
  Categoria,
  EstadoArticulo,
  Etiqueta,
} from '../../core/models/blog.models';
import { AuthService } from '../../core/services/auth.service';
import { BlogService } from '../../core/services/blog.service';

@Component({
  selector: 'app-panel',
  imports: [FormsModule, RouterLink],
  template: `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
      <div>
        <h1 style="margin: 0;">Panel de Autor</h1>
        <p style="margin: 0.2rem 0 0; color: var(--muted);">
          Sesion activa: <strong>{{ auth.user()?.nombre }}</strong> ({{ auth.user()?.perfil?.nombre }})
        </p>
      </div>
    </div>

    @if (mensajeOk()) {
      <div class="alert-ok">{{ mensajeOk() }}</div>
    }
    @if (mensajeError()) {
      <div class="alert-error">{{ mensajeError() }}</div>
    }

    <section class="card" style="margin-bottom: 1.5rem;">
      <h2 style="margin: 0 0 1rem; font-size: 1.2rem;">
        {{ editandoId() ? 'Editar articulo #' + editandoId() : 'Nuevo articulo' }}
      </h2>

      <form (ngSubmit)="guardar()" style="display: grid; gap: 0.9rem;">
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 0.9rem;">
          <div>
            <label for="titulo">Titulo</label>
            <input id="titulo" name="titulo" [(ngModel)]="titulo" required />
          </div>
          <div>
            <label for="categoria">Categoria</label>
            <select id="categoria" name="categoriaId" [(ngModel)]="categoriaId" required>
              @for (c of categorias(); track c.id) {
                <option [ngValue]="c.id">{{ c.nombre }}</option>
              }
            </select>
          </div>
        </div>

        <div>
          <label for="resumen">Resumen</label>
          <input id="resumen" name="resumen" [(ngModel)]="resumen" />
        </div>

        <div>
          <label for="contenido">Contenido</label>
          <textarea id="contenido" name="contenido" rows="5" [(ngModel)]="contenido" required></textarea>
        </div>

        <div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: start;">
          @if (!editandoId()) {
            <div style="min-width: 180px;">
              <label for="estadoInicial">Estado inicial</label>
              <select id="estadoInicial" name="estadoInicial" [(ngModel)]="estadoInicial">
                <option value="borrador">Borrador</option>
                <option value="publicado">Publicado</option>
              </select>
            </div>
          }

          <div>
            <label>Etiquetas</label>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              @for (tag of etiquetas(); track tag.id) {
                <button
                  type="button"
                  class="btn btn-sm"
                  [class.btn-primary]="etiquetasSeleccionadas().includes(tag.id)"
                  (click)="toggleEtiqueta(tag.id)"
                >
                  {{ tag.nombre }}
                </button>
              }
            </div>
          </div>
        </div>

        <div style="display: flex; gap: 0.6rem;">
          <button type="submit" class="btn btn-primary" [disabled]="guardando()">
            {{ guardando() ? 'Guardando...' : (editandoId() ? 'Actualizar' : 'Crear articulo') }}
          </button>
          @if (editandoId()) {
            <button type="button" class="btn" (click)="limpiarFormulario()">Cancelar edicion</button>
          }
        </div>
      </form>
    </section>

    <section class="card">
      <h2 style="margin: 0 0 1rem; font-size: 1.2rem;">Mis articulos ({{ misArticulos().length }})</h2>

      @if (misArticulos().length === 0) {
        <p style="color: var(--muted);">Aun no tienes articulos registrados.</p>
      } @else {
        <div style="display: grid; gap: 0.85rem;">
          @for (art of misArticulos(); track art.id) {
            <div style="border: 1px solid var(--border); border-radius: 8px; padding: 0.9rem; display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap; align-items: center;">
              <div>
                <div style="display: flex; gap: 0.45rem; align-items: center; margin-bottom: 0.3rem;">
                  <span [class]="'badge badge-' + art.estado">{{ art.estado }}</span>
                  @if (art.categoria) {
                    <span class="badge badge-cat">{{ art.categoria.nombre }}</span>
                  }
                </div>
                <strong>
                  <a [routerLink]="['/articulos', art.id]">{{ art.titulo }}</a>
                </strong>
              </div>

              <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                <button type="button" class="btn btn-sm" (click)="editar(art)">Editar</button>
                @if (art.estado !== 'publicado') {
                  <button type="button" class="btn btn-sm btn-primary" (click)="cambiarEstado(art, 'publicado')">Publicar</button>
                }
                @if (art.estado !== 'borrador') {
                  <button type="button" class="btn btn-sm" (click)="cambiarEstado(art, 'borrador')">A borrador</button>
                }
                @if (art.estado !== 'archivado') {
                  <button type="button" class="btn btn-sm" (click)="cambiarEstado(art, 'archivado')">Archivar</button>
                }
                <button type="button" class="btn btn-sm btn-danger" (click)="eliminar(art)">Eliminar</button>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `,
})
export class PanelComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly blog = inject(BlogService);

  readonly misArticulos = signal<Articulo[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly etiquetas = signal<Etiqueta[]>([]);
  readonly etiquetasSeleccionadas = signal<number[]>([]);
  readonly editandoId = signal<number | null>(null);
  readonly guardando = signal(false);
  readonly mensajeOk = signal<string | null>(null);
  readonly mensajeError = signal<string | null>(null);

  titulo = '';
  categoriaId = 1;
  resumen = '';
  contenido = '';
  estadoInicial: EstadoArticulo = 'borrador';

  ngOnInit(): void {
    this.blog.getCategorias().subscribe((res) => {
      this.categorias.set(res.data);
      if (res.data.length > 0) this.categoriaId = res.data[0].id;
    });
    this.blog.getEtiquetas().subscribe((res) => this.etiquetas.set(res.data));
    this.cargarMisArticulos();
  }

  cargarMisArticulos(): void {
    this.blog.getMisArticulos().subscribe({
      next: (res) => this.misArticulos.set(res.data),
      error: () => this.mensajeError.set('No se pudieron cargar tus articulos.'),
    });
  }

  toggleEtiqueta(id: number): void {
    const actual = this.etiquetasSeleccionadas();
    this.etiquetasSeleccionadas.set(
      actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id]
    );
  }

  editar(art: Articulo): void {
    this.limpiarMensajes();
    this.editandoId.set(art.id);
    this.titulo = art.titulo;
    this.categoriaId = art.categoria_id;
    this.resumen = art.resumen ?? '';
    this.contenido = art.contenido;
    this.etiquetasSeleccionadas.set((art.etiquetas ?? []).map((e) => e.id));
  }

  limpiarFormulario(): void {
    this.editandoId.set(null);
    this.titulo = '';
    this.resumen = '';
    this.contenido = '';
    this.estadoInicial = 'borrador';
    this.etiquetasSeleccionadas.set([]);
  }

  guardar(): void {
    this.limpiarMensajes();
    this.guardando.set(true);
    const id = this.editandoId();

    const obs = id
      ? this.blog.actualizarArticulo(id, {
          categoria_id: this.categoriaId,
          titulo: this.titulo,
          resumen: this.resumen || null,
          contenido: this.contenido,
          etiquetas: this.etiquetasSeleccionadas(),
        })
      : this.blog.crearArticulo({
          categoria_id: this.categoriaId,
          titulo: this.titulo,
          resumen: this.resumen || null,
          contenido: this.contenido,
          estado: this.estadoInicial,
          etiquetas: this.etiquetasSeleccionadas(),
        });

    obs.subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.mensajeOk.set(res.message);
        this.limpiarFormulario();
        this.cargarMisArticulos();
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.mensajeError.set(err.error?.error ?? err.error?.message ?? 'Error al guardar.');
      },
    });
  }

  cambiarEstado(art: Articulo, estado: EstadoArticulo): void {
    this.limpiarMensajes();
    this.blog.cambiarEstado(art.id, estado).subscribe({
      next: (res) => {
        this.mensajeOk.set(res.message);
        this.cargarMisArticulos();
      },
      error: (err: HttpErrorResponse) => {
        this.mensajeError.set(err.error?.error ?? err.error?.message ?? 'Error al cambiar estado.');
      },
    });
  }

  eliminar(art: Articulo): void {
    if (!confirm(`Eliminar "${art.titulo}"?`)) return;
    this.limpiarMensajes();
    this.blog.eliminarArticulo(art.id).subscribe({
      next: (res) => {
        this.mensajeOk.set(res.message);
        this.cargarMisArticulos();
      },
      error: (err: HttpErrorResponse) => {
        this.mensajeError.set(err.error?.message ?? 'No se pudo eliminar.');
      },
    });
  }

  private limpiarMensajes(): void {
    this.mensajeOk.set(null);
    this.mensajeError.set(null);
  }
}