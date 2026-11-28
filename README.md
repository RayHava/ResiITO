# ResiITO

Plataforma web para gestionar las **residencias profesionales del Instituto Tecnológico de Oaxaca**: las empresas proponen proyectos, coordinación los aprueba y acepta alumnos, los docentes asesoran y revisan los reportes, y la empresa evalúa al residente hasta su liberación.

- **Backend:** Node.js + Express 5, PostgreSQL, JWT, Multer (PDF), Nodemailer, Swagger.
- **Frontend:** React 19 + Vite + React Router.

---

## Contenido

1. [Cómo funciona](#cómo-funciona)
2. [Estructura del repositorio](#estructura-del-repositorio)
3. [Requisitos](#requisitos)
4. [Arranque rápido](#arranque-rápido)
5. [Base de datos y migraciones](#base-de-datos-y-migraciones)
6. [Crear la cuenta de coordinación](#crear-la-cuenta-de-coordinación)
7. [Variables de entorno](#variables-de-entorno)
8. [Scripts disponibles](#scripts-disponibles)
9. [API y documentación Swagger](#api-y-documentación-swagger)
10. [Despliegue](#despliegue)
11. [Problemas frecuentes](#problemas-frecuentes)

---

## Cómo funciona

### Roles

| Rol              | Qué hace                                                                                           |
|------------------|----------------------------------------------------------------------------------------------------|
| **Coordinación** | Da de alta usuarios, aprueba proyectos y define su cupo, acepta o rechaza postulaciones, asigna asesor y revisor, resuelve solicitudes de cambio de estatus y libera residencias. |
| **Empresa**      | Propone proyectos (vacantes), consulta quién se postuló y evalúa a sus residentes (0 a 100).       |
| **Alumno**       | Se postula a proyectos, entrega reportes en PDF y da seguimiento a su residencia.                  |
| **Docente**      | Como **asesor** o **revisor** de un proyecto, revisa reportes, deja observaciones y cierra el proyecto con el último reporte. |

No hay registro público: **coordinación crea todas las cuentas** (alumnos, empresas y docentes). Cada usuario recibe un correo con un enlace para crear su contraseña. La primera cuenta de coordinación se crea con un script (ver [más abajo](#crear-la-cuenta-de-coordinación)).

### Flujo de una residencia

```
Empresa propone proyecto ──► Coordinación lo aprueba y define el cupo
                                       │
Alumno se postula (máx. 3 en revisión) ◄┘
                                       │
Coordinación acepta al alumno ──► se abre su residencia "en proceso"
                                       │  (sus otras postulaciones se retiran)
Cupo completo = equipo formado ──► Coordinación asigna 1 asesor y 1 revisor
                                       │
Equipo entrega reportes ──► Docentes dan visto bueno o piden corrección
                                       │
Último reporte ──► proyecto "finalizado" (o "no concluido") para todo el equipo
                                       │
Empresa evalúa a cada residente ──► Coordinación libera la residencia
```

### Reglas importantes

- **Postulaciones:** un alumno puede tener como máximo **3 postulaciones en revisión**. Cuando coordinación lo acepta en un proyecto, sus demás postulaciones pendientes se eliminan y ya no puede postularse (solo ve *Mi residencia* y *Reportes*).
- **Cupo:** cuando un proyecto llena su cupo, las postulaciones pendientes a ese proyecto se rechazan automáticamente.
- **Equipos:** los alumnos aceptados en el mismo proyecto forman un equipo (`EQ-001`, `EQ-005`…). Los proyectos de cupo 1 son individuales.
- **Docentes:** se asignan solo cuando el equipo está completo. Cada proyecto tiene **un único asesor y un único revisor**, y un docente no puede ser ambos en el mismo proyecto.
- **Reportes:** son **del equipo**. Lo que sube un integrante lo ven todos, con quién lo subió. Solo se pueden entregar cuando el proyecto ya tiene asesor **y** revisor. Los PDF se pueden ver en la página sin descargarlos.
- **Liberación:** coordinación solo libera una residencia finalizada que ya tenga evaluación de la empresa.

---

## Estructura del repositorio

```
ResiITO/
├── backend/
│   ├── database/
│   │   └── migraciones/        # 000_esquema_inicial.sql, 001_…, 002_… (en orden)
│   ├── scripts/
│   │   ├── migrar.js           # aplica las migraciones pendientes
│   │   └── crearCoordinador.js # crea una cuenta de coordinación
│   ├── src/
│   │   ├── app.js              # servidor Express
│   │   ├── config/             # base de datos, correo, archivos, Swagger
│   │   ├── controllers/        # lógica de cada recurso
│   │   ├── middleware/         # autenticación (JWT) y subida de PDF
│   │   ├── routes/             # rutas + documentación OpenAPI
│   │   └── utils/              # permisos, validaciones, tokens
│   ├── uploads/                # PDFs subidos (no se versiona)
│   ├── .env.example
│   └── railway.json
├── frontend/
│   ├── src/
│   │   ├── pages/              # una carpeta por rol: alumno, empresa, docente, coordinacion
│   │   ├── components/         # piezas reutilizables (Equipo, VistaPDF, Dialogo…)
│   │   ├── api.js              # cliente HTTP con el token
│   │   ├── auth.jsx            # sesión del usuario
│   │   └── index.css           # sistema visual
│   ├── .env.example
│   └── railway.json
├── DESPLIEGUE.md               # guía de despliegue en Railway
└── README.md
```

---

## Requisitos

- **Node.js 22 o superior** (`node -v`)
- **PostgreSQL 14 o superior** (`psql --version`)
- npm (viene con Node.js)

---

## Arranque rápido

### 1. Clonar e instalar dependencias

```bash
git clone https://github.com/RayHava/ResiITO.git
cd ResiITO

cd backend && npm install
cd ../frontend && npm install
```

### 2. Crear la base de datos

Con el usuario `postgres` (o el que uses):

```bash
createdb -U postgres resiito
```

o desde `psql`:

```sql
CREATE DATABASE resiito;
```

### 3. Configurar el backend

```bash
cd backend
cp .env.example .env
```

Edita `backend/.env` y llena al menos:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=resiito
DB_USER=postgres
DB_PASSWORD=tu_contraseña_de_postgres
JWT_SECRET=una_clave_larga_y_aleatoria
FRONTEND_URL=http://localhost:5173
```

Para generar `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Crear las tablas

```bash
npm run migrar
```

### 5. Crear tu cuenta de coordinación

```bash
npm run crear-coordinador
```

### 6. Levantar los dos servidores

En una terminal (backend, puerto 3000):

```bash
cd backend
npm run dev
```

En otra terminal (frontend, puerto 5173):

```bash
cd frontend
npm run dev
```

Abre <http://localhost:5173> e inicia sesión con la cuenta de coordinación.

> En desarrollo, el frontend no necesita `VITE_API_URL`: Vite redirige todas las peticiones `/api` a `http://localhost:3000`.

### 7. Dar de alta usuarios

Desde **Coordinación → Usuarios** crea empresas, alumnos y docentes. Si no configuraste SMTP, el correo con el enlace de activación **aparece en la consola del backend**: copia el enlace y ábrelo en el navegador para crear la contraseña de esa cuenta.

---

## Base de datos y migraciones

La estructura de la base se define **únicamente** con los archivos de `backend/database/migraciones/`. Se aplican en orden alfabético:

| Archivo                           | Qué hace                                                              |
|-----------------------------------|-----------------------------------------------------------------------|
| `000_esquema_inicial.sql`         | Tablas base: usuarios, alumnos, empresas, vacantes, postulaciones, residencias, reportes, evaluaciones. |
| `001_coordinacion_docentes.sql`   | Rol docente, cuentas por invitación, aprobación de proyectos con cupo, asesores/revisores, observaciones y solicitudes de cambio de estatus. |
| `002_cuentas_inactivas.sql`       | Coordinación puede desactivar cuentas.                                |
| `003_limpiar_postulaciones.sql`   | Limpia postulaciones viejas según las reglas de límite y cupo.        |
| `004_reportes_por_equipo.sql`     | Los reportes pasan a ser del equipo (proyecto) y guardan quién los subió. |
| `005_un_asesor_un_revisor.sql`    | Un solo asesor y un solo revisor por proyecto.                        |

### Aplicar migraciones

```bash
cd backend
npm run migrar
```

- Lleva el registro en la tabla `migraciones`; solo ejecuta las que faltan.
- Cada migración corre dentro de una transacción: si falla, **no cambia nada** y el script se detiene.
- Si tu base ya tenía las tablas antes de que existiera `000_esquema_inicial.sql`, el script la marca como aplicada sin ejecutarla.
- Después de hacer `git pull`, corre `npm run migrar` por si un compañero agregó migraciones.

### Hacer un cambio a la base

1. Crea un archivo nuevo con el siguiente número: `006_descripcion_corta.sql`.
2. Escribe ahí los `ALTER TABLE`, `CREATE TABLE`, etc. (usa `IF EXISTS` / `IF NOT EXISTS` cuando se pueda).
3. Ejecuta `npm run migrar` y súbelo al repositorio.

**Nunca edites una migración que ya se aplicó** (en tu equipo o en producción): los demás no volverían a ejecutarla. Si algo quedó mal, corrígelo con una migración nueva.

### Empezar de cero

```bash
dropdb -U postgres resiito
createdb -U postgres resiito
cd backend && npm run migrar && npm run crear-coordinador
```

### Respaldos

Para guardar o compartir una copia con datos:

```bash
pg_dump -U postgres -d resiito -f respaldo.sql      # crear respaldo
psql    -U postgres -d resiito_copia -f respaldo.sql # restaurar en otra base
```

Los archivos `backend/database/*.sql` están en `.gitignore`: **no subas respaldos con datos reales al repositorio** (contienen correos y hashes de contraseñas).

---

## Crear la cuenta de coordinación

Como no hay registro público, la primera cuenta de coordinación se crea desde el servidor:

```bash
cd backend
npm run crear-coordinador
```

El script pide nombre, correo y contraseña (mínimo 12 caracteres; no se muestra al escribirla). La cuenta queda activa y puede iniciar sesión de inmediato. Puedes ejecutarlo varias veces para crear más cuentas de coordinación.

Contra la base de producción (Railway), ver la sección correspondiente en [DESPLIEGUE.md](DESPLIEGUE.md#4-primer-despliegue).

---

## Variables de entorno

### Backend (`backend/.env`)

| Variable        | Obligatoria | Descripción                                                                 |
|-----------------|:-----------:|-----------------------------------------------------------------------------|
| `PORT`          |             | Puerto del servidor. Por defecto `3000`.                                    |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | ✔ (local) | Conexión a PostgreSQL en desarrollo. |
| `DATABASE_URL`  | ✔ (producción) | Cadena de conexión completa. Si existe, se ignoran las `DB_*`.       |
| `JWT_SECRET`    | ✔           | Clave para firmar las sesiones. Larga, aleatoria y distinta en cada entorno. |
| `FRONTEND_URL`  | ✔           | URL del frontend. Se usa en los enlaces de los correos y, en producción, como origen permitido por CORS (varias separadas por comas). |
| `NODE_ENV`      |             | `production` en el servidor; activa la restricción de CORS.                 |
| `UPLOADS_DIR`   |             | Carpeta de los PDF. Por defecto `backend/uploads`.                          |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | | Correo saliente. Si `SMTP_HOST` está vacío, los correos se imprimen en la consola. |

Ejemplo con Gmail: `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465` y en `SMTP_PASSWORD` una *contraseña de aplicación* de la cuenta (no la contraseña normal).

### Frontend (`frontend/.env`)

| Variable       | Descripción                                                                     |
|----------------|---------------------------------------------------------------------------------|
| `VITE_API_URL` | URL del backend. **Vacía en desarrollo** (usa el proxy de Vite). En producción, el dominio del backend; se incrusta al compilar. |

`.env` nunca se sube al repositorio; usa `.env.example` como plantilla.

---

## Scripts disponibles

**Backend** (`cd backend`)

| Comando                     | Qué hace                                         |
|-----------------------------|--------------------------------------------------|
| `npm run dev`               | Servidor con recarga automática (nodemon).       |
| `npm start`                 | Servidor normal (producción).                    |
| `npm run migrar`            | Aplica las migraciones pendientes.               |
| `npm run crear-coordinador` | Crea una cuenta de coordinación.                 |

**Frontend** (`cd frontend`)

| Comando           | Qué hace                                                    |
|-------------------|-------------------------------------------------------------|
| `npm run dev`     | Servidor de desarrollo en <http://localhost:5173>.          |
| `npm run build`   | Compila a `frontend/dist`.                                  |
| `npm start`       | Sirve `dist/` como sitio (lo usa Railway).                  |
| `npm run preview` | Vista previa local de la compilación.                       |
| `npm run lint`    | Revisa el código con oxlint.                                |

---

## API y documentación Swagger

Con el backend corriendo:

- **Swagger:** <http://localhost:3000/api-docs> — todas las rutas, sus parámetros y respuestas.
- **Salud:** <http://localhost:3000/api/health> — confirma que el servidor y la base responden.

Para probar rutas protegidas en Swagger: inicia sesión con `POST /api/auth/login`, copia el `token` y pégalo en **Authorize**.

| Prefijo               | Recurso                                                      |
|-----------------------|--------------------------------------------------------------|
| `/api/auth`           | Inicio de sesión, perfil, contraseña, enlaces de activación  |
| `/api/usuarios`       | Alta y administración de usuarios (coordinación)             |
| `/api/vacantes`       | Proyectos, aprobación, cupo y docentes asignados             |
| `/api/postulaciones`  | Postulaciones y decisión de coordinación                     |
| `/api/residencias`    | Residencias y su estado                                      |
| `/api/reportes`       | Entrega, revisión, observaciones y PDF de reportes           |
| `/api/evaluaciones`   | Evaluación de la empresa                                     |
| `/api/solicitudes`    | Solicitudes de cambio de estatus (docente → coordinación)    |

La seguridad está en el backend: cada ruta verifica el token y el rol. El frontend solo oculta pantallas que no corresponden al usuario.

---

## Despliegue

El proyecto está preparado para **Railway** (PostgreSQL + backend con volumen para los PDF + frontend estático). Las migraciones se aplican solas en cada despliegue.

Guía completa paso a paso: **[DESPLIEGUE.md](DESPLIEGUE.md)**.

---

## Problemas frecuentes

**`No hay conexión con el servidor` en el frontend**
El backend no está corriendo o no está en el puerto 3000. Arráncalo con `npm run dev` en `backend/`.

**`Error al conectar PostgreSQL` al iniciar el backend**
Revisa que PostgreSQL esté encendido y que `DB_*` en `backend/.env` sean correctos (`pg_isready` te dice si acepta conexiones).

**`relation "usuarios" does not exist`**
Faltan las tablas: ejecuta `npm run migrar` en `backend/`.

**No llega el correo de activación**
Sin SMTP configurado, el enlace se imprime en la consola del backend. Con Gmail, usa una contraseña de aplicación y el puerto 465.

**`Correo o contraseña incorrectos` con una cuenta recién creada**
La cuenta aún no se activa: abre el enlace de activación para crear la contraseña. Coordinación puede reenviarlo desde *Usuarios*.

**Un PDF no abre (“No se pudo descargar el archivo PDF”)**
El registro existe pero el archivo no está en `backend/uploads/reportes` (por ejemplo, se subió en otra computadora). Los PDF no se versionan en git.

**El alumno no puede entregar reportes**
Su proyecto todavía no tiene asesor y revisor. Coordinación los asigna en *Proyectos → Asignar docentes* cuando el equipo está completo.
