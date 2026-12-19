USE blog_academico;

DROP TRIGGER IF EXISTS trg_articulos_before_insert;
DROP TRIGGER IF EXISTS trg_articulos_before_update;
DROP TRIGGER IF EXISTS trg_articulos_after_insert;
DROP TRIGGER IF EXISTS trg_articulos_after_update;
DROP TRIGGER IF EXISTS trg_articulos_after_delete;

DELIMITER //

CREATE TRIGGER trg_articulos_before_insert
BEFORE INSERT ON articulos
FOR EACH ROW
BEGIN
    DECLARE v_activo TINYINT(1);

    SELECT activo INTO v_activo
    FROM usuarios
    WHERE id = NEW.autor_id;

    IF v_activo IS NULL OR v_activo = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'No se puede crear el articulo: el autor esta inactivo o no existe.';
    END IF;

    IF NEW.estado = 'publicado' AND CHAR_LENGTH(TRIM(NEW.contenido)) = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'No se puede publicar un articulo con contenido vacio.';
    END IF;

    IF NEW.estado = 'publicado' AND NEW.publicado_en IS NULL THEN
        SET NEW.publicado_en = NOW();
    ELSEIF NEW.estado = 'borrador' THEN
        SET NEW.publicado_en = NULL;
    END IF;
END //

CREATE TRIGGER trg_articulos_before_update
BEFORE UPDATE ON articulos
FOR EACH ROW
BEGIN
    IF NEW.estado = 'publicado' AND CHAR_LENGTH(TRIM(NEW.contenido)) = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'No se puede publicar un articulo con contenido vacio.';
    END IF;

    IF NEW.estado = 'publicado' AND NEW.publicado_en IS NULL THEN
        SET NEW.publicado_en = NOW();
    ELSEIF NEW.estado = 'borrador' THEN
        SET NEW.publicado_en = NULL;
    END IF;
END //

CREATE TRIGGER trg_articulos_after_insert
AFTER INSERT ON articulos
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_auditoria (tabla_afectada, registro_id, operacion, usuario_bd, detalle)
    VALUES (
        'articulos',
        NEW.id,
        'INSERT',
        USER(),
        CONCAT('Alta de articulo "', NEW.titulo, '" con estado ', NEW.estado)
    );
END //

CREATE TRIGGER trg_articulos_after_update
AFTER UPDATE ON articulos
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_auditoria (tabla_afectada, registro_id, operacion, usuario_bd, detalle)
    VALUES (
        'articulos',
        NEW.id,
        'UPDATE',
        USER(),
        CONCAT('Actualizacion de articulo "', NEW.titulo, '" (estado: ', OLD.estado, ' -> ', NEW.estado, ')')
    );
END //

CREATE TRIGGER trg_articulos_after_delete
AFTER DELETE ON articulos
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_auditoria (tabla_afectada, registro_id, operacion, usuario_bd, detalle)
    VALUES (
        'articulos',
        OLD.id,
        'DELETE',
        USER(),
        CONCAT('Eliminacion de articulo "', OLD.titulo, '"')
    );
END //

DELIMITER ;

