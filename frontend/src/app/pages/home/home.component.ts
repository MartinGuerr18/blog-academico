import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Articulo, Categoria, Etiqueta } from '../../core/models/blog.models';
import { BlogService } from '../../core/services/blog.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule, DatePipe],
  template: `
    <section class="card" style="margin-bottom: 1.5rem;">
      <h1 style="margin: 0 0 0.35rem;">Blog Academico</h1>
      <p style="margin: 0 0 1rem; color: var(--muted);">
        Articulos publicados sobre Bases de Datos, Desarrollo Web y Sistemas.
      </p>

      <form (ngSubmit)="buscar()" style="display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 0.75rem; align-items: end;">
        <div>
          <label for="q">Buscar</label>
          <input id="q" name="q" [(ngModel)]="q" placeholder="Titulo o resumen..." />
        </div>
        <div>
          <label for="cat">Categoria</label>
          <select id="cat" name="categoriaId" [(ngModel)]="categoriaId">
            <option [ngValue]="undefined">Todas</option>
            @for (c of categorias(); track c.id) {
              <option [ngValue]="c.id">{{ c.nombre }}</option>
            }
          </select>
        </div>
        <div>
          <label for="tag">Etiqueta</label>
          <select id="tag" name="etiquetaId" [(ngModel)]="etiquetaId">
            <option [ngValue]="undefined">Todas</option>
            @for (e of etiquetas(); track e.id) {
              <option [ngValue]="e.id">{{ e.nombre }}</option>
            }
          </select>
        </div>
        <button type="submit" class="btn btn-primary">Filtrar</button>
      </form>
    </section>

    @if (cargando()) {
      <p style="color: var(--muted);">Cargando articulos...</p>
    } @else if (articulos().length === 0) {
      <div class="card">No se encontraron articulos publicados con esos filtros.</div>
    } @else {
      <div style="display: grid; gap: 1rem;">
        @for (art of articulos(); track art.id) {
          <article class="card">
            <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap;">
              @if (art.categoria) {
                <span class="badge badge-cat">{{ art.categoria.nombre }}</span>
              }
              <span style="font-size: 0.85rem; color: var(--muted);">
                Por {{ art.autor?.nombre ?? 'Autor' }}
                @if (art.publicado_en) {
                  · {{ art.publicado_en | date: 'mediumDate' }}
                }
              </span>
            </div>

            <h2 style="margin: 0 0 0.4rem; font-size: 1.3rem;">
              <a [routerLink]="['/articulos', art.id]">{{ art.titulo }}</a>
            </h2>

            @if (art.resumen) {
              <p style="margin: 0 0 0.75rem; color: var(--muted);">{{ art.resumen }}</p>
            }

            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
              @for (tag of art.etiquetas ?? []; track tag.id) {
                <span class="badge">#{{ tag.nombre }}</span>
              }
            </div>
          </article>
        }
      </div>
    }
  `,
})
export class HomeComponent implements OnInit {
  private readonly blog = inject(BlogService);

  readonly articulos = signal<Articulo[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly etiquetas = signal<Etiqueta[]>([]);
  readonly cargando = signal(true);

  q = '';
  categoriaId?: number;
  etiquetaId?: number;

  ngOnInit(): void {
    this.blog.getCategorias().subscribe((res) => this.categorias.set(res.data));
    this.blog.getEtiquetas().subscribe((res) => this.etiquetas.set(res.data));
    this.buscar();
  }

  buscar(): void {
    this.cargando.set(true);
    this.blog
      .getArticulos({
        q: this.q,
        categoria_id: this.categoriaId,
        etiqueta_id: this.etiquetaId,
      })
      .subscribe({
        next: (res) => {
          this.articulos.set(res.data);
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      });
  }
}