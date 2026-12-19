USE blog_academico;

CREATE TABLE IF NOT EXISTS bitacora_auditoria (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    tabla_afectada VARCHAR(60) NOT NULL,
    registro_id BIGINT UNSIGNED NOT NULL,
    operacion ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    usuario_bd VARCHAR(100) NOT NULL,
    detalle TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_bitacora_auditoria_tabla_reg (tabla_afectada, registro_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bitacora_errores (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    procedimiento VARCHAR(100) NOT NULL,
    codigo_sqlstate CHAR(5) NOT NULL,
    codigo_mysql INT NULL,
    mensaje TEXT NOT NULL,
    usuario_bd VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_bitacora_errores_proc (procedimiento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Privilegios append-only para la app y solo lectura para auditoria
GRANT INSERT ON blog_academico.bitacora_auditoria TO 'rol_operador';
GRANT INSERT ON blog_academico.bitacora_errores TO 'rol_operador';
GRANT SELECT ON blog_academico.bitacora_auditoria TO 'rol_auditor';
GRANT SELECT ON blog_academico.bitacora_errores TO 'rol_auditor';

FLUSH PRIVILEGES;
