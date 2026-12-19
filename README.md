# Blog Académico Full-Stack (MySQL 8.4 + Laravel 12 + Angular 22)

Aplicación web full-stack desarrollada en formato **monorepo** que integra gobernanza estricta de base de datos, API REST con autenticación por tokens y una SPA moderna con control de acceso por roles (RBAC).

---

## Arquitectura del Monorepo

```text
blog-academico/
├── docker-compose.yml   # Contenedor MySQL 8.4
├── .env                 # Variables de entorno para Docker (no versionado)
├── db/                  # Scripts SQL: esquema, roles, triggers, SPs y seed
├── backend/             # API REST en Laravel 12 + Sanctum
└── frontend/            # SPA en Angular 22 (Signals, Guards, Interceptors)
```

### Stack Tecnológico
* **Base de Datos:** MySQL 8.4 (Docker) con roles, principio de mínimo privilegio, triggers, procedimientos almacenados transaccionales y bitácoras.
* **Backend:** PHP / Laravel 12, Laravel Sanctum (Bearer tokens), Eloquent ORM, Policies y CORS explícito.
* **Frontend:** Angular 22, TypeScript, Signals, `HttpClient` con interceptor funcional y guards de ruta (`authGuard`, `adminGuard`).

---

## Requisitos Previos

* Docker Desktop (para MySQL 8.4)
* PHP 8.2+ y Composer
* Node.js 20+ y npm

---

## Instalación y Ejecución Local

### 1. Base de Datos (MySQL 8.4)
Desde la raíz del proyecto, levanta el contenedor de MySQL:

```powershell
docker compose up -d
```

### 2. Backend (Laravel 12)
```powershell
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve --host=127.0.0.1 --port=8000
```
*(Configura las credenciales de `app_blog` en `backend/.env` apuntando a `127.0.0.1:3306` y base `blog_academico`).*

### 3. Frontend (Angular 22)
En una segunda terminal:

```powershell
cd frontend
npm install
npx ng serve
```

Abre **`http://localhost:4200`** en el navegador.

---

## Credenciales de Prueba

| Correo | Contraseña | Perfil | Comportamiento esperado |
| :--- | :--- | :--- | :--- |
| `admin@blog.edu` | `password` | `administrador` | Acceso completo al Panel de Autor y a la vista de **Auditoría**. |
| `martin@blog.edu` | `password` | `autor` | Acceso al Panel de Autor (CRUD de sus artículos). Recibe **403** en `/api/auditoria`. |
| `inactivo@blog.edu` | `password` | `autor` (inactivo) | Bloqueado al iniciar sesión (**HTTP 403**). |

---

## Endpoints Principales de la API (`/api`)

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Público | Autentica usuario activo y emite Bearer token (Sanctum). |
| `GET` | `/api/categorias` | Público | Lista de categorías ordenadas alfabéticamente. |
| `GET` | `/api/etiquetas` | Público | Lista de etiquetas disponibles. |
| `GET` | `/api/articulos` | Público | Artículos `publicado` con filtros (`q`, `categoria_id`, `etiqueta_id`). |
| `GET` | `/api/articulos/{articulo}` | Público | Detalle de un artículo con autor, categoría y etiquetas. |
| `GET` | `/api/me` | Autenticado | Datos del usuario autenticado y su perfil. |
| `POST` | `/api/logout` | Autenticado | Revoca el token actual. |
| `GET` | `/api/mis-articulos` | Autenticado | Lista todos los artículos del autor autenticado (incluye borradores). |
| `POST` | `/api/articulos` | Autenticado | Crea artículo con etiquetas vía `sp_crear_articulo_con_etiquetas`. |
| `PUT` | `/api/articulos/{articulo}` | Dueño (`Policy`) | Actualiza contenido y etiquetas del artículo. |
| `PATCH` | `/api/articulos/{articulo}/estado` | Dueño (`Policy`) | Cambia estado (`borrador`, `publicado`, `archivado`) vía `sp_cambiar_estado_articulo`. |
| `DELETE` | `/api/articulos/{articulo}` | Dueño (`Policy`) | Elimina el artículo y registra el evento en auditoría. |
| `GET` | `/api/auditoria` | Solo `administrador` | Consulta de solo lectura de `bitacora_auditoria` y `bitacora_errores`. |

---

## Guía de Defensa Académica

### Base de Datos III
1. **Principio de mínimo privilegio:** Laravel nunca se conecta como `root`. Usa el usuario `app_blog` con el rol `rol_operador`, que solo tiene permisos puntuales sobre tablas operativas, `EXECUTE` sobre procedimientos almacenados, `UPDATE` restringido únicamente a las columnas `(last_used_at, updated_at)` en `personal_access_tokens` y `SELECT` de solo lectura en las bitácoras.
2. **Transacciones y atomicidad:** `sp_crear_articulo_con_etiquetas` inserta el artículo y sus etiquetas dentro de una transacción. Si una etiqueta no existe, ejecuta `ROLLBACK`, registra el error en `bitacora_errores` y devuelve el error a la API (**HTTP 422**).
3. **Triggers y trazabilidad:** Los triggers sobre `articulos` asignan automáticamente `publicado_en` al pasar a `publicado` y registran cada `INSERT`, `UPDATE` y `DELETE` en `bitacora_auditoria` (incluyendo `usuario_bd`, visible en vivo en la pantalla `/auditoria`).

### Páginas Web II
1. **Seguridad en API REST:** Autenticación stateless con **Laravel Sanctum** (Bearer tokens), bloqueo de cuentas inactivas (**403**), **CORS** restringido explícitamente a `http://localhost:4200` y doble validación de autoría mediante `ArticuloPolicy` (**403** si otro usuario intenta editar o eliminar un artículo ajeno).
2. **Arquitectura moderna en Angular 22:** Estado reactivo con **Signals** (`AuthService`), inyección automática del token mediante **Interceptor funcional** (`authInterceptor`) y protección de rutas por autenticación y rol (`authGuard` y `adminGuard`).
3. **Observabilidad:** La vista `/auditoria` demuestra la integración completa entre frontend, backend y base de datos mostrando en tiempo real los registros de triggers y rollbacks sin exponer permisos de escritura.