USE blog_academico;

DROP PROCEDURE IF EXISTS sp_crear_articulo_con_etiquetas;
DROP PROCEDURE IF EXISTS sp_cambiar_estado_articulo;

DELIMITER //

CREATE PROCEDURE sp_crear_articulo_con_etiquetas(
    IN p_autor_id BIGINT UNSIGNED,
    IN p_categoria_id BIGINT UNSIGNED,
    IN p_titulo VARCHAR(200),
    IN p_slug VARCHAR(220),
    IN p_resumen VARCHAR(500),
    IN p_contenido LONGTEXT,
    IN p_estado VARCHAR(20),
    IN p_etiquetas_json JSON,
    OUT p_articulo_id BIGINT UNSIGNED
)
SQL SECURITY INVOKER
BEGIN
    DECLARE v_idx INT DEFAULT 0;
    DECLARE v_total INT DEFAULT 0;
    DECLARE v_etiqueta_id BIGINT UNSIGNED;
    DECLARE v_sqlstate CHAR(5) DEFAULT '45000';
    DECLARE v_errno INT DEFAULT 0;
    DECLARE v_msg TEXT;
    DECLARE v_msg_corto VARCHAR(128);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        GET DIAGNOSTICS CONDITION 1
            v_sqlstate = RETURNED_SQLSTATE,
            v_errno = MYSQL_ERRNO,
            v_msg = MESSAGE_TEXT;

        ROLLBACK;

        INSERT INTO bitacora_errores (procedimiento, codigo_sqlstate, codigo_mysql, mensaje, usuario_bd)
        VALUES (
            'sp_crear_articulo_con_etiquetas',
            v_sqlstate,
            v_errno,
            COALESCE(v_msg, 'Error desconocido'),
            CURRENT_USER()
        );

        SET v_msg_corto = LEFT(COALESCE(v_msg, 'Error al crear articulo'), 128);
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg_corto;
    END;

    IF p_estado NOT IN ('borrador', 'publicado', 'archivado') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Estado invalido. Use borrador, publicado o archivado.';
    END IF;

    IF p_etiquetas_json IS NOT NULL AND JSON_TYPE(p_etiquetas_json) <> 'ARRAY' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El parametro de etiquetas debe ser un arreglo JSON.';
    END IF;

    START TRANSACTION;

    INSERT INTO articulos (autor_id, categoria_id, titulo, slug, resumen, contenido, estado)
    VALUES (p_autor_id, p_categoria_id, p_titulo, p_slug, p_resumen, p_contenido, p_estado);

    SET p_articulo_id = LAST_INSERT_ID();

    IF p_etiquetas_json IS NOT NULL THEN
        SET v_total = JSON_LENGTH(p_etiquetas_json);
        WHILE v_idx < v_total DO
            SET v_etiqueta_id = CAST(
                JSON_UNQUOTE(JSON_EXTRACT(p_etiquetas_json, CONCAT('$[', v_idx, ']')))
                AS UNSIGNED
            );
            INSERT INTO articulo_etiqueta (articulo_id, etiqueta_id)
            VALUES (p_articulo_id, v_etiqueta_id);
            SET v_idx = v_idx + 1;
        END WHILE;
    END IF;

    COMMIT;
END //

CREATE PROCEDURE sp_cambiar_estado_articulo(
    IN p_articulo_id BIGINT UNSIGNED,
    IN p_usuario_id BIGINT UNSIGNED,
    IN p_nuevo_estado VARCHAR(20)
)
SQL SECURITY INVOKER
BEGIN
    DECLARE v_autor_id BIGINT UNSIGNED;
    DECLARE v_sqlstate CHAR(5) DEFAULT '45000';
    DECLARE v_errno INT DEFAULT 0;
    DECLARE v_msg TEXT;
    DECLARE v_msg_corto VARCHAR(128);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        GET DIAGNOSTICS CONDITION 1
            v_sqlstate = RETURNED_SQLSTATE,
            v_errno = MYSQL_ERRNO,
            v_msg = MESSAGE_TEXT;

        ROLLBACK;

        INSERT INTO bitacora_errores (procedimiento, codigo_sqlstate, codigo_mysql, mensaje, usuario_bd)
        VALUES (
            'sp_cambiar_estado_articulo',
            v_sqlstate,
            v_errno,
            COALESCE(v_msg, 'Error desconocido'),
            CURRENT_USER()
        );

        SET v_msg_corto = LEFT(COALESCE(v_msg, 'Error al cambiar estado'), 128);
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = v_msg_corto;
    END;

    IF p_nuevo_estado NOT IN ('borrador', 'publicado', 'archivado') THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Estado invalido. Use borrador, publicado o archivado.';
    END IF;

    START TRANSACTION;

    SELECT autor_id INTO v_autor_id
    FROM articulos
    WHERE id = p_articulo_id
    FOR UPDATE;

    IF v_autor_id IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El articulo especificado no existe.';
    END IF;

    IF v_autor_id <> p_usuario_id THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Solo el autor propietario puede cambiar el estado del articulo.';
    END IF;

    UPDATE articulos
    SET estado = p_nuevo_estado
    WHERE id = p_articulo_id;

    COMMIT;
END //

DELIMITER ;

GRANT EXECUTE ON PROCEDURE blog_academico.sp_crear_articulo_con_etiquetas TO 'rol_operador';
GRANT EXECUTE ON PROCEDURE blog_academico.sp_cambiar_estado_articulo TO 'rol_operador';
FLUSH PRIVILEGES;
