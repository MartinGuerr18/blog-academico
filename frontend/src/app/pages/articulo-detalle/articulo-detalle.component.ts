import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Articulo } from '../../core/models/blog.models';
import { BlogService } from '../../core/services/blog.service';

@Component({
  selector: 'app-articulo-detalle',
  imports: [RouterLink, DatePipe],
  template: `
    <p style="margin-top: 0;">
      <a routerLink="/">&larr; Volver al listado</a>
    </p>

    @if (cargando()) {
      <p style="color: var(--muted);">Cargando articulo...</p>
    } @else if (error()) {
      <div class="alert-error">{{ error() }}</div>
    } @else if (articulo(); as art) {
      <article class="card">
        <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap;">
          @if (art.categoria) {
            <span class="badge badge-cat">{{ art.categoria.nombre }}</span>
          }
          <span class="badge" [class]="'badge badge-' + art.estado">{{ art.estado }}</span>
          <span style="font-size: 0.85rem; color: var(--muted);">
            Por {{ art.autor?.nombre ?? 'Autor' }}
            @if (art.publicado_en) {
              · {{ art.publicado_en | date: 'medium' }}
            }
          </span>
        </div>

        <h1 style="margin: 0 0 0.75rem;">{{ art.titulo }}</h1>

        @if (art.resumen) {
          <p style="font-size: 1.05rem; color: var(--muted); margin: 0 0 1.25rem;">
            {{ art.resumen }}
          </p>
        }

        <div style="white-space: pre-line; border-top: 1px solid var(--border); padding-top: 1rem;">
          {{ art.contenido }}
        </div>

        <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-top: 1.5rem;">
          @for (tag of art.etiquetas ?? []; track tag.id) {
            <span class="badge">#{{ tag.nombre }}</span>
          }
        </div>
      </article>
    }
  `,
})
export class ArticuloDetalleComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly blog = inject(BlogService);

  readonly articulo = signal<Articulo | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.blog.getArticulo(id).subscribe({
      next: (res) => {
        this.articulo.set(res.data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se encontro el articulo solicitado.');
        this.cargando.set(false);
      },
    });
  }
}