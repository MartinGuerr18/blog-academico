USE blog_academico;

-- 1. Perfiles del sistema
INSERT IGNORE INTO perfiles (id, nombre, descripcion) VALUES
(1, 'administrador', 'Gestiona catalogos y configuracion general del blog'),
(2, 'autor', 'Crea, edita y publica sus propios articulos'),
(3, 'lector', 'Consulta articulos publicados');

-- 2. Usuarios de prueba (hash bcrypt estandar de pruebas de Laravel = "password")
INSERT IGNORE INTO usuarios (id, perfil_id, nombre, email, password, activo) VALUES
(1, 1, 'Admin Academico', 'admin@blog.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
(2, 2, 'Martin Autor', 'martin@blog.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1),
(3, 2, 'Autor Inactivo', 'inactivo@blog.edu', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 0);

-- 3. Categorias
INSERT IGNORE INTO categorias (id, nombre, slug, descripcion) VALUES
(1, 'Bases de Datos', 'bases-de-datos', 'Modelado, SQL, transacciones y administracion'),
(2, 'Desarrollo Web', 'desarrollo-web', 'APIs REST, backend y frontend moderno'),
(3, 'Sistemas y Redes', 'sistemas-y-redes', 'Arquitectura, Linux, contenedores y redes');

-- 4. Etiquetas
INSERT IGNORE INTO etiquetas (id, nombre, slug) VALUES
(1, 'MySQL', 'mysql'),
(2, 'Laravel', 'laravel'),
(3, 'Angular', 'angular'),
(4, 'Docker', 'docker'),
(5, 'Seguridad', 'seguridad');
