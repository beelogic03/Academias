
BEGIN;


CREATE TABLE paquetes (
    idPaquete INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    clasesPorSemana SMALLINT NOT NULL,
    precio NUMERIC(12,2) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT ckCantidadClases CHECK (clasesPorSemana > 0),
    CONSTRAINT ckPrecioPaquete CHECK (precio >= 0)
);


CREATE TABLE matriculas (
    idMatricula INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idEstudiante VARCHAR(30) NOT NULL REFERENCES estudiantes(identificacion),
    idGrupo INTEGER NOT NULL REFERENCES grupos(idGrupo),
    matriculadoPor INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    fechaMatricula TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fechaPrimeraAsistencia DATE,
    estado VARCHAR(15) NOT NULL DEFAULT 'PENDIENTE',

    bajaSolicitadaPor INTEGER REFERENCES usuarios(idUsuario),
    fechaSolicitudBaja TIMESTAMPTZ,
    fechaBaja DATE,
    CONSTRAINT ckSolicitudBaja CHECK (
        num_nonnulls(bajaSolicitadaPor,fechaSolicitudBaja,fechaBaja) IN (0,3)
    ),
    CONSTRAINT ckEstadoMatricula
        CHECK (estado IN ('PENDIENTE', 'ACTIVA', 'SUSPENDIDA', 'CANCELADA')),
    CONSTRAINT ckInicioMatricula
        CHECK (estado <> 'ACTIVA' OR fechaPrimeraAsistencia IS NOT NULL),
    CONSTRAINT uqMatriculaGrupo UNIQUE (idMatricula, idGrupo)
);


CREATE TABLE periodosMatricula (
    idPeriodo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idMatricula INTEGER NOT NULL REFERENCES matriculas(idMatricula),
    idPaquete INTEGER NOT NULL REFERENCES paquetes(idPaquete),
    precioAcordado NUMERIC(12,2) NOT NULL CHECK (precioAcordado >= 0),
    clasesPorSemana SMALLINT NOT NULL CHECK (clasesPorSemana > 0),
    fechaInicio DATE,
    fechaFin DATE,
    estado VARCHAR(15) NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT ckEstadoPeriodo
        CHECK (estado IN ('PENDIENTE', 'ACTIVO', 'FINALIZADO', 'CANCELADO')),
    CONSTRAINT ckFechasPeriodo CHECK (
        (fechaInicio IS NULL AND fechaFin IS NULL
            AND estado IN ('PENDIENTE', 'CANCELADO'))
        OR (fechaInicio IS NOT NULL AND fechaFin IS NOT NULL
            AND fechaFin > fechaInicio)
    ),
    CONSTRAINT uqPeriodoMatricula UNIQUE (idPeriodo, idMatricula)
);

CREATE UNIQUE INDEX uqPeriodoActivo ON periodosMatricula (idMatricula)
    WHERE estado = 'ACTIVO';


CREATE TABLE matriculasHorarios (
    idPeriodo INTEGER NOT NULL,
    idMatricula INTEGER NOT NULL,
    idGrupo INTEGER NOT NULL,
    idHorario INTEGER NOT NULL,

    CONSTRAINT pkMatriculasHorarios PRIMARY KEY (idPeriodo, idHorario),
    CONSTRAINT fkSeleccionPeriodo FOREIGN KEY (idPeriodo, idMatricula)
        REFERENCES periodosMatricula(idPeriodo, idMatricula),
    CONSTRAINT fkSeleccionGrupo FOREIGN KEY (idMatricula, idGrupo)
        REFERENCES matriculas(idMatricula, idGrupo),
    CONSTRAINT fkSeleccionHorario FOREIGN KEY (idHorario, idGrupo)
        REFERENCES horarios(idHorario, idGrupo)
);


CREATE TABLE sesiones (
    idSesion INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idHorario INTEGER NOT NULL REFERENCES horarios(idHorario),
    idProfesor INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    fecha DATE NOT NULL,
    horaInicio TIME NOT NULL,
    horaFin TIME NOT NULL,
    estado VARCHAR(15) NOT NULL DEFAULT 'PROGRAMADA',

    notasDeClase TEXT,
    CONSTRAINT ckHorasSesion CHECK (horaFin > horaInicio),
    CONSTRAINT ckEstadoSesion
        CHECK (estado IN ('PROGRAMADA', 'REALIZADA', 'CANCELADA')),
    CONSTRAINT uqHorarioFecha UNIQUE (idHorario, fecha),
    CONSTRAINT uqSesionHorario UNIQUE (idSesion, idHorario)
);


CREATE TABLE asistencias (
    idAsistencia INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idPeriodo INTEGER NOT NULL,
    idHorario INTEGER NOT NULL,
    idSesion INTEGER NOT NULL,
    registradoPor INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    estado VARCHAR(15) NOT NULL,
    observacion TEXT,
    fechaRegistro TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fkAsistenciaSeleccion FOREIGN KEY (idPeriodo, idHorario)
        REFERENCES matriculasHorarios(idPeriodo, idHorario),
    CONSTRAINT fkAsistenciaSesion FOREIGN KEY (idSesion, idHorario)
        REFERENCES sesiones(idSesion, idHorario),
    CONSTRAINT uqAsistenciaPeriodoSesion UNIQUE (idPeriodo, idSesion),
    CONSTRAINT ckEstadoAsistencia
        CHECK (estado IN ('PRESENTE', 'AUSENTE', 'JUSTIFICADO'))
);

COMMIT;
