export interface Perfil {
  id: number;
  nombre: string;
  descripcion: string | null;
}

export interface User {
  id: number;
  perfil_id: number;
  nombre: string;
  email: string;
  activo: boolean;
  perfil?: Perfil;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
}

export interface Etiqueta {
  id: number;
  nombre: string;
  slug: string;
}

export type EstadoArticulo = 'borrador' | 'publicado' | 'archivado';

export interface Articulo {
  id: number;
  autor_id: number;
  categoria_id: number;
  titulo: string;
  slug: string;
  resumen: string | null;
  contenido: string;
  estado: EstadoArticulo;
  publicado_en: string | null;
  created_at: string;
  updated_at: string;
  autor?: Pick<User, 'id' | 'nombre' | 'perfil_id'>;
  categoria?: Pick<Categoria, 'id' | 'nombre' | 'slug'>;
  etiquetas?: Pick<Etiqueta, 'id' | 'nombre' | 'slug'>[];
}

export interface LoginResponse {
  token_type: string;
  access_token: string;
  user: User;
}

export interface ArticuloPayload {
  categoria_id: number;
  titulo: string;
  slug?: string;
  resumen?: string | null;
  contenido: string;
  estado?: EstadoArticulo;
  etiquetas?: number[];
}