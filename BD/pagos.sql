
-- Orden: Usuarios.sql, Sedes.sql, Matricula.sql, pagos.sql
BEGIN;


CREATE TABLE mensualidades (
    idMensualidad INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPeriodo INTEGER NOT NULL UNIQUE REFERENCES periodosMatricula(idPeriodo),
    fechaEmision DATE NOT NULL DEFAULT CURRENT_DATE,
    fechaVencimiento DATE NOT NULL,
    monto NUMERIC(12,2) NOT NULL,
    estado VARCHAR(15) NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT ckMontoMensualidad CHECK (monto >= 0 AND monto <> 'NaN'::numeric),
    CONSTRAINT ckFechasMensualidad CHECK (fechaVencimiento >= fechaEmision),
    CONSTRAINT ckEstadoMensualidad CHECK (estado IN
        ('PENDIENTE', 'EN_REVISION', 'PAGADA', 'VENCIDA', 'ANULADA'))
);


CREATE TABLE pagos (
    idPago INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    registradoPor INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    revisadoPor INTEGER REFERENCES usuarios(idUsuario),
    monto NUMERIC(12,2) NOT NULL,
    fechaRegistro TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fechaRevision TIMESTAMPTZ,
    metodoPago VARCHAR(30) NOT NULL,
    referencia VARCHAR(100),
    comprobante TEXT,
    observacion TEXT,
    motivoRechazo TEXT,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT ckMontoPago CHECK (monto > 0 AND monto <> 'NaN'::numeric),
    CONSTRAINT ckMetodoPago CHECK (metodoPago IN ('SINPE','TRANSFERENCIA','EFECTIVO')),
    CONSTRAINT ckComprobante CHECK (
        metodoPago = 'EFECTIVO' OR NULLIF(TRIM(comprobante), '') IS NOT NULL
    ),
    CONSTRAINT ckEstadoPago CHECK (estado IN ('PENDIENTE','APROBADO','RECHAZADO')),
    CONSTRAINT ckRevisionPago CHECK (
        (estado = 'PENDIENTE' AND revisadoPor IS NULL AND fechaRevision IS NULL)
        OR (estado IN ('APROBADO','RECHAZADO') AND revisadoPor IS NOT NULL
            AND fechaRevision IS NOT NULL AND fechaRevision >= fechaRegistro)
    ),
    CONSTRAINT ckMotivoRechazo CHECK (
        (estado = 'RECHAZADO' AND NULLIF(TRIM(motivoRechazo),'') IS NOT NULL)
        OR (estado <> 'RECHAZADO' AND motivoRechazo IS NULL)
    )
);

/*PARA CUbrir varias mensualidades atrasadas */
CREATE TABLE detallePagos (
    idPago INTEGER NOT NULL REFERENCES pagos(idPago),
    idMensualidad INTEGER NOT NULL REFERENCES mensualidades(idMensualidad),
    montoAplicado NUMERIC(12,2) NOT NULL CHECK (montoAplicado > 0),
    PRIMARY KEY (idPago,idMensualidad)
);

-- El backend crea y entrega los avisos. Un aviso general puede omitir idMensualidad.
CREATE TABLE notificaciones (
    idNotificacion INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    idMensualidad INTEGER REFERENCES mensualidades(idMensualidad),
    titulo VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(30) NOT NULL,
    canal VARCHAR(20) NOT NULL DEFAULT 'SISTEMA',
    fechaCreacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fechaProgramada TIMESTAMPTZ,
    fechaEnvio TIMESTAMPTZ,
    estado VARCHAR(15) NOT NULL DEFAULT 'PENDIENTE',
    leida BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT ckTipoNotificacion CHECK (tipo IN (
        'RECORDATORIO_PAGO','PAGO_RECIBIDO','PAGO_APROBADO','PAGO_RECHAZADO',
        'PAGO_VENCIDO','MATRICULA','AVISO_GENERAL'
    )),
    CONSTRAINT ckCanalNotificacion CHECK (canal IN ('SISTEMA','CORREO','WHATSAPP')),
    CONSTRAINT ckEstadoNotificacion CHECK (estado IN
        ('PENDIENTE','ENVIADA','FALLIDA','CANCELADA'))
);

COMMIT;
