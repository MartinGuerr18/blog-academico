import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
import { ArticuloDetalleComponent } from './pages/articulo-detalle/articulo-detalle.component';
import { AuditoriaComponent } from './pages/auditoria/auditoria.component';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { PanelComponent } from './pages/panel/panel.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'articulos/:id', component: ArticuloDetalleComponent },
  { path: 'login', component: LoginComponent },
  { path: 'panel', component: PanelComponent, canActivate: [authGuard] },
  { path: 'auditoria', component: AuditoriaComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' },
];