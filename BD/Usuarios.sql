-- NG Natación | 1 de 4 | Usuarios.sql
-- Orden: Usuarios.sql, Sedes.sql, Matricula.sql, pagos.sql
BEGIN;

CREATE TABLE roles (
    idRol INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    descripcion TEXT
);

CREATE TABLE usuarios (
    idUsuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    passwordHash TEXT,
    cuentaActivada BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fechaCreacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (NOT cuentaActivada OR NULLIF(trim(passwordHash),'') IS NOT NULL)
);

CREATE TABLE estudiantes (
    identificacion VARCHAR(30) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    fechaNacimiento DATE NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fechaRegistro DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE responsablesEstudiantes (
    idUsuario INTEGER REFERENCES usuarios(idUsuario),
    idEstudiante VARCHAR(30) REFERENCES estudiantes(identificacion),
    parentesco VARCHAR(30) NOT NULL CHECK (parentesco IN ('PADRE','MADRE','TUTOR')),
    responsablePrincipal BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY(idUsuario,idEstudiante)
);

CREATE TABLE activaciones (
    idActivacion INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    idUsuario INTEGER NOT NULL REFERENCES usuarios(idUsuario),
    tokenHash TEXT NOT NULL UNIQUE,
    fechaCreacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fechaVencimiento TIMESTAMPTZ NOT NULL DEFAULT NOW()+INTERVAL '24 hours',
    utilizado BOOLEAN NOT NULL DEFAULT FALSE
);

-- Una cuenta puede tener varios roles.
CREATE TABLE usuariosRoles (
    idUsuario INTEGER REFERENCES usuarios(idUsuario),
    idRol INTEGER REFERENCES roles(idRol),
    PRIMARY KEY (idUsuario,idRol)
);

-- Un vínculo verificado une una cuenta con su propia ficha de estudiante.
-- Una ficha infantil puede existir sin cuenta.
CREATE TABLE cuentasEstudiantes (
    idUsuario INTEGER PRIMARY KEY REFERENCES usuarios(idUsuario),
    idEstudiante VARCHAR(30) NOT NULL UNIQUE REFERENCES estudiantes(identificacion)
);

CREATE TABLE permisos (
    idPermiso INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo TEXT NOT NULL UNIQUE
);

CREATE TABLE rolesPermisos (
    idRol INTEGER REFERENCES roles(idRol),
    idPermiso INTEGER REFERENCES permisos(idPermiso),
    alcance TEXT NOT NULL CHECK(alcance IN ('TODOS','ASIGNADO','PROPIO','HIJOS')),
    PRIMARY KEY (idRol,idPermiso,alcance)
);

COMMIT;
