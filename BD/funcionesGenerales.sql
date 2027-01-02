
BEGIN;
LOCK TABLE pagos, mensualidades IN ACCESS EXCLUSIVE MODE;

CREATE TABLE detallePagos (
    idPago INTEGER NOT NULL REFERENCES pagos(idPago),
    idMensualidad INTEGER NOT NULL REFERENCES mensualidades(idMensualidad),
    montoAplicado NUMERIC(12,2) NOT NULL CHECK (montoAplicado > 0),
    PRIMARY KEY (idPago,idMensualidad)
);
CREATE INDEX idxDetalleMensualidad ON detallePagos(idMensualidad);

INSERT INTO detallePagos(idPago,idMensualidad,montoAplicado)
SELECT idPago,idMensualidad,monto FROM pagos;

DROP TRIGGER trgValidarPago ON pagos;
DROP TRIGGER trgActualizarMensualidad ON pagos;
DROP FUNCTION fnValidarPago();
DROP FUNCTION fnActualizarMensualidad();
-- Los índices antiguos sobre esta columna también desaparecen.
ALTER TABLE pagos DROP COLUMN idMensualidad;

CREATE FUNCTION fnAdminNG(actor INTEGER) RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
    SELECT EXISTS (SELECT 1 FROM usuarios u JOIN roles r USING(idRol)
        WHERE u.idUsuario = actor AND u.activo
          AND UPPER(TRIM(r.nombre)) IN ('ADMIN','ADMINISTRADOR'));
$$;

CREATE FUNCTION fnGestionaMatricula(actor INTEGER, matricula INTEGER)
RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
    SELECT fnAdminNG(actor) OR EXISTS (
        SELECT 1 FROM matriculas m JOIN responsablesEstudiantes re USING(idEstudiante)
        JOIN usuarios u ON u.idUsuario = re.idUsuario
        WHERE m.idMatricula = matricula AND u.idUsuario = actor AND u.activo
    );
$$;

-- Una sola transferencia por todas las cuotas seleccionadas. Se admiten
-- varios hijos del mismo responsable. Nunca se reciben abonos parciales.
CREATE FUNCTION registrarPago(
    actor INTEGER, cuotas INTEGER[], metodo TEXT, total NUMERIC,
    foto TEXT DEFAULT NULL, refBanco TEXT DEFAULT NULL
) RETURNS INTEGER LANGUAGE plpgsql AS $$
DECLARE
    cuota RECORD;
    suma NUMERIC := 0;
    cantidad INTEGER := 0;
    nuevo INTEGER;
    efectivo BOOLEAN := metodo = 'EFECTIVO';
BEGIN
    IF COALESCE(cardinality(cuotas),0) = 0 OR metodo IS NULL
       OR metodo NOT IN ('SINPE','TRANSFERENCIA','EFECTIVO') THEN
        RAISE EXCEPTION 'Seleccione mensualidades y un método válido';
    END IF;
    IF efectivo AND NOT fnAdminNG(actor) THEN
        RAISE EXCEPTION 'Solo administración puede recibir efectivo';
    END IF;
    IF NOT efectivo AND NULLIF(TRIM(foto),'') IS NULL THEN
        RAISE EXCEPTION 'Se requiere la clave privada del comprobante';
    END IF;
    -- Bloquear en orden para evitar que dos solicitudes cobren la misma cuota.
    FOR cuota IN SELECT m.*,p.idMatricula FROM mensualidades m
        JOIN periodosMatricula p USING(idPeriodo)
        WHERE m.idMensualidad = ANY(cuotas)
        ORDER BY m.idMensualidad FOR UPDATE OF m
    LOOP
        IF NOT fnGestionaMatricula(actor,cuota.idMatricula) THEN
            RAISE EXCEPTION 'Mensualidad no autorizada';
        END IF;
        IF cuota.estado NOT IN ('VENCIDA','PENDIENTE') OR cuota.monto <= 0 THEN
            RAISE EXCEPTION 'Mensualidad no disponible para pago';
        END IF;
        cantidad := cantidad + 1;
        suma := suma + cuota.monto;
    END LOOP;
    IF cantidad <> cardinality(cuotas) THEN
        RAISE EXCEPTION 'Hay mensualidades inexistentes, nulas o repetidas';
    END IF;
    IF total IS DISTINCT FROM suma THEN
        RAISE EXCEPTION 'El total debe coincidir con la suma de las mensualidades';
    END IF;

    INSERT INTO pagos(registradoPor,metodoPago,monto,comprobante,referencia,
                      estado,revisadoPor,fechaRevision)
    VALUES(actor,metodo,total,foto,refBanco,
           CASE WHEN efectivo THEN 'APROBADO' ELSE 'PENDIENTE' END,
           CASE WHEN efectivo THEN actor END,CASE WHEN efectivo THEN NOW() END)
    RETURNING idPago INTO nuevo;

    INSERT INTO detallePagos(idPago,idMensualidad,montoAplicado)
        SELECT nuevo,idMensualidad,monto FROM mensualidades WHERE idMensualidad = ANY(cuotas);
    UPDATE mensualidades SET estado = CASE WHEN efectivo THEN 'PAGADA' ELSE 'EN_REVISION' END
        WHERE idMensualidad = ANY(cuotas);
    RETURN nuevo;
END;
$$;

CREATE FUNCTION revisarPago(actor INTEGER, pago INTEGER, aprobar BOOLEAN, motivo TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
    importe NUMERIC;
    aplicado NUMERIC := 0;
    cuota RECORD;
BEGIN
    IF NOT fnAdminNG(actor) OR aprobar IS NULL THEN
        RAISE EXCEPTION 'Se requiere administrador y decisión válida';
    END IF;
    IF NOT aprobar AND NULLIF(TRIM(motivo),'') IS NULL THEN
        RAISE EXCEPTION 'Indique el motivo de rechazo';
    END IF;
    SELECT monto INTO importe FROM pagos
      WHERE idPago = pago AND estado = 'PENDIENTE' FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'No existe ese pago pendiente'; END IF;
    FOR cuota IN SELECT m.*,d.montoAplicado FROM detallePagos d
        JOIN mensualidades m USING(idMensualidad) WHERE d.idPago = pago
        ORDER BY m.idMensualidad FOR UPDATE OF m
    LOOP
        IF cuota.estado <> 'EN_REVISION' OR cuota.monto <> cuota.montoAplicado THEN
            RAISE EXCEPTION 'Estado o importe inconsistente en la mensualidad';
        END IF;
        aplicado := aplicado + cuota.montoAplicado;
    END LOOP;
    IF aplicado <> importe THEN RAISE EXCEPTION 'Detalle de pago incompleto'; END IF;
    UPDATE pagos SET estado = CASE WHEN aprobar THEN 'APROBADO' ELSE 'RECHAZADO' END,
        revisadoPor = actor, fechaRevision = clock_timestamp(),
        motivoRechazo = CASE WHEN NOT aprobar THEN motivo END WHERE idPago = pago;
    UPDATE mensualidades m SET estado = CASE WHEN aprobar THEN 'PAGADA'
        WHEN m.fechaVencimiento < (NOW() AT TIME ZONE 'America/Costa_Rica')::date
            THEN 'VENCIDA' ELSE 'PENDIENTE' END
    FROM detallePagos d WHERE d.idPago = pago AND m.idMensualidad = d.idMensualidad;
END;
$$;

-- Baja al cierre. VENCIDA es un estado de mensualidades, no de matriculas.
ALTER TABLE matriculas
    ADD COLUMN bajaSolicitadaPor INTEGER REFERENCES usuarios(idUsuario),
    ADD COLUMN fechaSolicitudBaja TIMESTAMPTZ,
    ADD COLUMN fechaBaja DATE,
    ADD CONSTRAINT ckSolicitudBaja CHECK (
        num_nonnulls(bajaSolicitadaPor,fechaSolicitudBaja,fechaBaja) IN (0,3)
    );

-- La API debe consultar esta vista para acceso y renovación, aun si el
-- proceso diario se ejecuta tarde. fechaBaja es el primer día sin acceso.
CREATE VIEW vwEstadoMatriculas AS
SELECT m.*, CASE WHEN fechaBaja <= (NOW() AT TIME ZONE 'America/Costa_Rica')::date
    THEN 'CANCELADA' ELSE m.estado END AS estadoEfectivo,
    (fechaBaja IS NULL AND m.estado = 'ACTIVA') AS permiteRenovar
FROM matriculas m;

CREATE FUNCTION fnControlPeriodoBaja() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE limite DATE;
BEGIN
    IF NEW.estado IN ('PENDIENTE','ACTIVO') THEN
        SELECT fechaBaja INTO limite FROM matriculas WHERE idMatricula = NEW.idMatricula FOR UPDATE;
        IF limite IS NOT NULL AND (NEW.estado = 'PENDIENTE' OR NEW.fechaFin > limite
            OR limite <= (NOW() AT TIME ZONE 'America/Costa_Rica')::date) THEN
            RAISE EXCEPTION 'Matrícula con baja solicitada. Renovación bloqueada';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER trgControlPeriodoBaja BEFORE INSERT OR UPDATE ON periodosMatricula
FOR EACH ROW EXECUTE FUNCTION fnControlPeriodoBaja();

CREATE FUNCTION eliminarMatricula(actor INTEGER, matricula INTEGER)
RETURNS DATE LANGUAGE plpgsql AS $$
DECLARE
    hoy DATE := (NOW() AT TIME ZONE 'America/Costa_Rica')::date;
    limite DATE;
    ficha matriculas%ROWTYPE;
BEGIN
    SELECT * INTO ficha FROM matriculas WHERE idMatricula = matricula FOR UPDATE;
    IF NOT FOUND OR NOT fnGestionaMatricula(actor,matricula) THEN
        RAISE EXCEPTION 'Matrícula inexistente o sin autorización';
    END IF;
    IF ficha.fechaBaja IS NOT NULL THEN RETURN ficha.fechaBaja; END IF;
    IF ficha.estado <> 'ACTIVA' AND NOT (ficha.estado = 'SUSPENDIDA' AND EXISTS (
        SELECT 1 FROM mensualidades m JOIN periodosMatricula p USING(idPeriodo)
        WHERE p.idMatricula = matricula AND (m.estado = 'VENCIDA'
           OR (m.estado = 'PENDIENTE' AND m.fechaVencimiento < hoy))
    )) THEN RAISE EXCEPTION 'La matrícula no está activa ni suspendida por deuda vencida'; END IF;

    SELECT COALESCE(MAX(fechaFin),hoy) INTO limite FROM periodosMatricula
      WHERE idMatricula = matricula AND estado = 'ACTIVO'
        AND fechaInicio <= hoy AND hoy < fechaFin;

    -- Una cuota futura con dinero comprometido necesita resolución administrativa.
    -- No se borran ni se reembolsan pagos automáticamente.
    PERFORM 1 FROM periodosMatricula p WHERE p.idMatricula = matricula FOR UPDATE;
    PERFORM 1 FROM mensualidades m JOIN periodosMatricula p USING(idPeriodo)
      WHERE p.idMatricula = matricula AND (p.fechaInicio >= limite OR p.fechaInicio IS NULL)
        AND p.estado IN ('ACTIVO','PENDIENTE') ORDER BY m.idMensualidad FOR UPDATE OF m;
    IF EXISTS (SELECT 1 FROM mensualidades m JOIN periodosMatricula p USING(idPeriodo)
        WHERE p.idMatricula = matricula AND (p.fechaInicio >= limite OR p.fechaInicio IS NULL)
        AND p.estado IN ('ACTIVO','PENDIENTE') AND m.estado IN ('PAGADA','EN_REVISION')) THEN
        RAISE EXCEPTION 'Resuelva primero el pago anticipado o en revisión del periodo futuro';
    END IF;
    UPDATE mensualidades m SET estado = 'ANULADA' FROM periodosMatricula p
      WHERE p.idPeriodo = m.idPeriodo AND p.idMatricula = matricula
        AND (p.fechaInicio >= limite OR p.fechaInicio IS NULL)
        AND p.estado IN ('ACTIVO','PENDIENTE') AND m.estado IN ('PENDIENTE','VENCIDA');
    UPDATE periodosMatricula SET estado = 'CANCELADO'
      WHERE idMatricula = matricula AND estado IN ('PENDIENTE','ACTIVO')
        AND (fechaInicio >= limite OR fechaInicio IS NULL);
    UPDATE periodosMatricula SET estado = 'FINALIZADO'
      WHERE idMatricula = matricula AND estado = 'ACTIVO' AND fechaFin <= hoy;
    UPDATE matriculas SET fechaSolicitudBaja = NOW(), bajaSolicitadaPor = actor,
        fechaBaja = limite, estado = CASE WHEN limite <= hoy THEN 'CANCELADA' ELSE estado END
      WHERE idMatricula = matricula;
    RETURN limite;
END;
$$;

CREATE FUNCTION procesarBajas() RETURNS INTEGER LANGUAGE plpgsql AS $$
DECLARE hoy DATE := (NOW() AT TIME ZONE 'America/Costa_Rica')::date;
        cantidad INTEGER;
BEGIN
    PERFORM 1 FROM matriculas WHERE fechaBaja <= hoy AND estado <> 'CANCELADA'
        ORDER BY idMatricula FOR UPDATE;
    UPDATE periodosMatricula p SET estado = 'FINALIZADO' FROM matriculas m
        WHERE p.idMatricula = m.idMatricula AND m.fechaBaja <= hoy
        AND p.estado = 'ACTIVO' AND p.fechaFin <= hoy;
    UPDATE matriculas SET estado = 'CANCELADA' WHERE fechaBaja <= hoy AND estado <> 'CANCELADA';
    GET DIAGNOSTICS cantidad = ROW_COUNT;
    RETURN cantidad;
END;
$$;

REVOKE EXECUTE ON FUNCTION registrarPago(integer,integer[],text,numeric,text,text),
    revisarPago(integer,integer,boolean,text), eliminarMatricula(integer,integer),
    procesarBajas() FROM PUBLIC;
COMMIT;

-- Ejemplos para el backend privado (propietario de las funciones o rol autorizado).
-- SELECT registrarPago(15, ARRAY[1,2,3], 'SINPE', 45000, 'privado/foto.webp', 'TX01');
-- SELECT revisarPago(1, 7, TRUE);
-- SELECT revisarPago(1, 7, FALSE, 'Comprobante ilegible');
-- SELECT registrarPago(1, ARRAY[4,5], 'EFECTIVO', 30000);
-- SELECT eliminarMatricula(15, 8); -- actor, matrícula. Devuelve fecha efectiva.
-- SELECT procesarBajas(); -- programar diariamente antes de renovar.
-- Consultas de pagos por cuota: pagos JOIN detallePagos USING(idPago)
-- JOIN mensualidades USING(idMensualidad). Sumar montoAplicado por cuota.
