
BEGIN;

CREATE TABLE sedes (
    idSede INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT NOT NULL,
    enlaceMaps TEXT NOT NULL,
    latitud NUMERIC(9,6) NOT NULL CHECK (latitud BETWEEN -90 AND 90),
    longitud NUMERIC(9,6) NOT NULL CHECK (longitud BETWEEN -180 AND 180),
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE profesoresSedes (
    idProfesor INTEGER REFERENCES usuarios(idUsuario),
    idSede INTEGER REFERENCES sedes(idSede),
    PRIMARY KEY(idProfesor,idSede)
);

CREATE TABLE cursos (
    idCurso INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    edadMinima INTEGER NOT NULL,
    edadMaxima INTEGER NOT NULL,
    CHECK (edadMinima >= 0 AND edadMaxima >= edadMinima)
);

CREATE TABLE grupos (
    idGrupo INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idSede INTEGER NOT NULL REFERENCES sedes(idSede),
    idCurso INTEGER NOT NULL REFERENCES cursos(idCurso),
    nombre VARCHAR(100) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);


CREATE TABLE horarios (
    idHorario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idGrupo INTEGER NOT NULL REFERENCES grupos(idGrupo),
    idProfesor INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    diaSemana INTEGER NOT NULL CHECK (diaSemana BETWEEN 1 AND 7),
    horaInicio TIME NOT NULL,
    horaFin TIME NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    capacidad INTEGER CHECK (capacidad > 0),
    CHECK (horaFin > horaInicio),
    UNIQUE(idHorario,idGrupo)
);

COMMIT;
