import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Articulo,
  ArticuloPayload,
  AuditoriaResponse,
  Categoria,
  EstadoArticulo,
  Etiqueta,
} from '../models/blog.models';

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getCategorias(): Observable<{ data: Categoria[] }> {
    return this.http.get<{ data: Categoria[] }>(`${this.apiUrl}/categorias`);
  }

  getEtiquetas(): Observable<{ data: Etiqueta[] }> {
    return this.http.get<{ data: Etiqueta[] }>(`${this.apiUrl}/etiquetas`);
  }

  getArticulos(filtros?: {
    categoria_id?: number;
    etiqueta_id?: number;
    q?: string;
  }): Observable<{ data: Articulo[] }> {
    let params = new HttpParams();
    if (filtros?.categoria_id) params = params.set('categoria_id', filtros.categoria_id);
    if (filtros?.etiqueta_id) params = params.set('etiqueta_id', filtros.etiqueta_id);
    if (filtros?.q?.trim()) params = params.set('q', filtros.q.trim());

    return this.http.get<{ data: Articulo[] }>(`${this.apiUrl}/articulos`, { params });
  }

  getArticulo(id: number): Observable<{ data: Articulo }> {
    return this.http.get<{ data: Articulo }>(`${this.apiUrl}/articulos/${id}`);
  }

  getMisArticulos(): Observable<{ data: Articulo[] }> {
    return this.http.get<{ data: Articulo[] }>(`${this.apiUrl}/mis-articulos`);
  }

  crearArticulo(payload: ArticuloPayload): Observable<{ message: string; data: Articulo }> {
    return this.http.post<{ message: string; data: Articulo }>(
      `${this.apiUrl}/articulos`,
      payload
    );
  }

  actualizarArticulo(
    id: number,
    payload: Partial<ArticuloPayload>
  ): Observable<{ message: string; data: Articulo }> {
    return this.http.put<{ message: string; data: Articulo }>(
      `${this.apiUrl}/articulos/${id}`,
      payload
    );
  }

  cambiarEstado(
    id: number,
    estado: EstadoArticulo
  ): Observable<{ message: string; data: Articulo }> {
    return this.http.patch<{ message: string; data: Articulo }>(
      `${this.apiUrl}/articulos/${id}/estado`,
      { estado }
    );
  }

  eliminarArticulo(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/articulos/${id}`);
  }

  getAuditoria(): Observable<AuditoriaResponse> {
    return this.http.get<AuditoriaResponse>(`${this.apiUrl}/auditoria`);
  }
}