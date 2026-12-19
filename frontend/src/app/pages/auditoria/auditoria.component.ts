import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { BitacoraAuditoria, BitacoraError } from '../../core/models/blog.models';
import { BlogService } from '../../core/services/blog.service';

@Component({
  selector: 'app-auditoria',
  imports: [DatePipe],
  template: `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.25rem;">
      <div>
        <h1 style="margin: 0;">Auditoria y Bitacoras</h1>
        <p style="margin: 0.25rem 0 0; color: var(--muted);">
          Consulta de solo lectura de los registros generados por triggers y procedimientos almacenados en MySQL 8.4.
        </p>
      </div>
      <button type="button" class="btn btn-primary" (click)="cargar()" [disabled]="cargando()">
        {{ cargando() ? 'Actualizando...' : 'Actualizar' }}
      </button>
    </div>

    @if (error()) {
      <div class="alert-error">{{ error() }}</div>
    }

    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
      <button
        type="button"
        class="btn"
        [class.btn-primary]="tab() === 'auditoria'"
        (click)="tab.set('auditoria')"
      >
        Bitacora de Auditoria ({{ auditoria().length }})
      </button>
      <button
        type="button"
        class="btn"
        [class.btn-primary]="tab() === 'errores'"
        (click)="tab.set('errores')"
      >
        Bitacora de Errores ({{ errores().length }})
      </button>
    </div>

    @if (cargando()) {
      <p style="color: var(--muted);">Cargando registros...</p>
    } @else if (tab() === 'auditoria') {
      <section class="card" style="overflow-x: auto;">
        @if (auditoria().length === 0) {
          <p style="margin: 0; color: var(--muted);">No hay eventos registrados en bitacora_auditoria.</p>
        } @else {
          <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
            <thead>
              <tr style="text-align: left; border-bottom: 2px solid var(--border); color: var(--muted);">
                <th style="padding: 0.6rem;">ID</th>
                <th style="padding: 0.6rem;">Fecha</th>
                <th style="padding: 0.6rem;">Operacion</th>
                <th style="padding: 0.6rem;">Tabla / Reg.</th>
                <th style="padding: 0.6rem;">Usuario BD</th>
                <th style="padding: 0.6rem;">Detalle</th>
              </tr>
            </thead>
            <tbody>
              @for (item of auditoria(); track item.id) {
                <tr style="border-bottom: 1px solid var(--border);">
                  <td style="padding: 0.6rem;">#{{ item.id }}</td>
                  <td style="padding: 0.6rem; white-space: nowrap;">{{ item.created_at | date: 'short' }}</td>
                  <td style="padding: 0.6rem;">
                    <span
                      class="badge"
                      [class.badge-publicado]="item.operacion === 'INSERT'"
                      [class.badge-borrador]="item.operacion === 'UPDATE'"
                      [style.background]="item.operacion === 'DELETE' ? '#fee2e2' : null"
                      [style.color]="item.operacion === 'DELETE' ? '#991b1b' : null"
                    >
                      {{ item.operacion }}
                    </span>
                  </td>
                  <td style="padding: 0.6rem;">{{ item.tabla_afectada }} #{{ item.registro_id }}</td>
                  <td style="padding: 0.6rem; font-family: monospace; font-size: 0.85rem;">{{ item.usuario_bd }}</td>
                  <td style="padding: 0.6rem;">{{ item.detalle ?? '-' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    } @else {
      <section class="card" style="overflow-x: auto;">
        @if (errores().length === 0) {
          <p style="margin: 0; color: var(--muted);">No hay errores registrados en bitacora_errores.</p>
        } @else {
          <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
            <thead>
              <tr style="text-align: left; border-bottom: 2px solid var(--border); color: var(--muted);">
                <th style="padding: 0.6rem;">ID</th>
                <th style="padding: 0.6rem;">Fecha</th>
                <th style="padding: 0.6rem;">Procedimiento</th>
                <th style="padding: 0.6rem;">SQLSTATE / Codigo</th>
                <th style="padding: 0.6rem;">Usuario BD</th>
                <th style="padding: 0.6rem;">Mensaje</th>
              </tr>
            </thead>
            <tbody>
              @for (err of errores(); track err.id) {
                <tr style="border-bottom: 1px solid var(--border);">
                  <td style="padding: 0.6rem;">#{{ err.id }}</td>
                  <td style="padding: 0.6rem; white-space: nowrap;">{{ err.created_at | date: 'short' }}</td>
                  <td style="padding: 0.6rem; font-family: monospace; font-size: 0.85rem;">{{ err.procedimiento }}</td>
                  <td style="padding: 0.6rem;">
                    <span class="badge" style="background: #fee2e2; color: #991b1b;">
                      {{ err.codigo_sqlstate }} {{ err.codigo_mysql ? '(' + err.codigo_mysql + ')' : '' }}
                    </span>
                  </td>
                  <td style="padding: 0.6rem; font-family: monospace; font-size: 0.85rem;">{{ err.usuario_bd }}</td>
                  <td style="padding: 0.6rem;">{{ err.mensaje }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </section>
    }
  `,
})
export class AuditoriaComponent implements OnInit {
  private readonly blog = inject(BlogService);

  readonly auditoria = signal<BitacoraAuditoria[]>([]);
  readonly errores = signal<BitacoraError[]>([]);
  readonly tab = signal<'auditoria' | 'errores'>('auditoria');
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.blog.getAuditoria().subscribe({
      next: (res) => {
        this.auditoria.set(res.auditoria);
        this.errores.set(res.errores);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.message ?? 'No se pudieron cargar las bitacoras.');
        this.cargando.set(false);
      },
    });
  }
}