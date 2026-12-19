-- Roles de mínimo privilegio para blog_academico
CREATE ROLE IF NOT EXISTS 'rol_lectura', 'rol_operador', 'rol_auditor';

-- 1. rol_lectura: solo lectura de contenido público y columnas no sensibles
GRANT SELECT ON blog_academico.perfiles TO 'rol_lectura';
GRANT SELECT (id, perfil_id, nombre, activo) ON blog_academico.usuarios TO 'rol_lectura';
GRANT SELECT ON blog_academico.categorias TO 'rol_lectura';
GRANT SELECT ON blog_academico.articulos TO 'rol_lectura';
GRANT SELECT ON blog_academico.etiquetas TO 'rol_lectura';
GRANT SELECT ON blog_academico.articulo_etiqueta TO 'rol_lectura';

-- 2. rol_operador: cuenta de aplicación (Laravel)
GRANT SELECT ON blog_academico.perfiles TO 'rol_operador';
GRANT SELECT, INSERT, UPDATE ON blog_academico.usuarios TO 'rol_operador';
GRANT SELECT, INSERT, UPDATE, DELETE ON blog_academico.categorias TO 'rol_operador';
GRANT SELECT, INSERT, UPDATE, DELETE ON blog_academico.articulos TO 'rol_operador';
GRANT SELECT, INSERT, UPDATE, DELETE ON blog_academico.etiquetas TO 'rol_operador';
GRANT SELECT, INSERT, UPDATE, DELETE ON blog_academico.articulo_etiqueta TO 'rol_operador';

-- 3. rol_auditor: solo lectura completa sin exponer contraseñas
GRANT SELECT ON blog_academico.perfiles TO 'rol_auditor';
GRANT SELECT (id, perfil_id, nombre, email, activo, created_at, updated_at) ON blog_academico.usuarios TO 'rol_auditor';
GRANT SELECT ON blog_academico.categorias TO 'rol_auditor';
GRANT SELECT ON blog_academico.articulos TO 'rol_auditor';
GRANT SELECT ON blog_academico.etiquetas TO 'rol_auditor';
GRANT SELECT ON blog_academico.articulo_etiqueta TO 'rol_auditor';

FLUSH PRIVILEGES;
