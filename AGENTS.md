# AGENTS.md: FACET Recursos

Guía para agentes de código (Claude Code, Cursor, etc.). Leé este archivo completo al empezar cada sesión.

## 1. Qué es el proyecto

Aplicación web para estudiantes de la FACET (UNT, Tucumán) que reúne y organiza material de estudio (PDFs, resúmenes, teoría, videos, apuntes y resoluciones de código) por **carrera → módulo/año → materia → tipo de recurso**. Los estudiantes pueden aportar material, que un moderador revisa antes de publicar, y ganan puntos y posición en un ranking por carrera.

- **Usuarios:** estudiantes (principalmente desde el celular), ingresantes, colaboradores, moderadores y admin (el dueño del proyecto).
- **Prioridad absoluta del MVP:** que un estudiante encuentre y vea un PDF en menos de 30 segundos y 3 toques. Todo lo demás viene después.
- **Restricción de costos:** el proyecto corre en la PC del dueño (servidor propio, archivos en disco local, sin nube de pago). El diseño debe permitir migrar a un VPS más adelante sin reescribir.
- **Primera materia objetivo:** Programación 1 (cursada actualmente por el dueño). Es la única materia con contenido completo y verificado en el MVP. Las demás se irán incorporando.
- **Contenido premium / con requisitos:** los prácticos resueltos paso a paso (sección de programación interactiva) solo se muestran a usuarios que hayan donado o superen un umbral de reputación (puntos por aportes aprobados). El resto ve el enunciado pero no la solución guiada.

## 2. Cómo trabajar (reglas para el agente)

1. Trabajá **solo en la semana marcada en "Estado actual"** (sección 9). No adelantes tareas de semanas futuras.
2. Antes de programar, proponé un plan de pasos chicos y esperá confirmación si la tarea es ambigua. Si falta información, **preguntá; no inventes**.
3. Cambios pequeños y verificables: un paso por vez, con commits atómicos y mensajes claros (Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`).
4. Después de cada paso: correr `pnpm lint`, `pnpm typecheck` y `pnpm test`, y confirmar que la app levanta.
5. No agregues dependencias nuevas sin explicar por qué y sin confirmación.
6. No toques archivos fuera del alcance de la tarea. Si ves un problema ajeno, mencionalo al final en vez de arreglarlo.
7. Al terminar una tarea, actualizá la checklist de la semana y dejá una nota breve de qué queda pendiente.
8. Seguí las reglas de seguridad de la sección 7 en **todo** el código, sin excepciones.
9. **Nunca marques algo como verificado si no lo ejecutaste.** Si un comando requiere acceso de red o filesystem que el sandbox no tiene, decílo explícitamente. Cuando modifiques un archivo, mostrá el diff real (salida de `git diff` o antes/después leído en el mismo turno), no un resumen.

## 3. Stack

Todo en TypeScript (modo estricto). Lo marcado como *(propuesto)* se puede cambiar con confirmación del dueño.

| Capa | Tecnología |
|---|---|
| Frontend | React + TypeScript + Vite, PWA (`vite-plugin-pwa`) |
| UI | shadcn/ui + Tailwind CSS (mobile first, modo oscuro) |
| Rutas y datos | React Router + TanStack Query |
| Visor PDF | react-pdf (pdf.js) |
| Visor de código | Shiki *(propuesto)* |
| Backend | Node.js + TypeScript con Fastify *(propuesto)* |
| Validación | Zod, con esquemas compartidos entre web y api |
| Base de datos | PostgreSQL + Drizzle ORM *(propuesto)* |
| Auth | Google OAuth con sesiones por cookie httpOnly *(propuesto)* |
| Archivos | Disco local detrás de la interfaz `StorageProvider` |
| Despliegue | Docker Compose + Caddy, publicado con Cloudflare Tunnel |
| Backups | pg_dump + restic/rsync a disco externo |

## 4. Estructura del repositorio

```
/
├─ apps/
│  ├─ web/          # React + Vite
│  └─ api/          # Fastify
├─ packages/
│  └─ shared/       # tipos y esquemas zod compartidos
├─ docs/            # especificaciones por épica y semana
├─ scripts/         # importación desde Drive (rclone), backups, seeds
├─ docker-compose.yml
└─ AGENTS.md
```

Monorepo con **pnpm workspaces**.

## 5. Comandos

```
pnpm install          # instalar dependencias
pnpm dev              # web + api en modo desarrollo
pnpm lint             # ESLint + Prettier
pnpm typecheck        # tsc --noEmit en todos los paquetes
pnpm test             # tests (Vitest)
pnpm db:migrate       # aplicar migraciones
pnpm db:seed          # datos de ejemplo
docker compose up -d  # levantar todo el entorno
```

Si algún comando todavía no existe, crealo como parte de la Semana 1.

## 6. Convenciones de código

- Código, nombres de variables, funciones, tablas y commits en **inglés**. Textos visibles para el usuario en **español rioplatense/argentino** (por ejemplo "Subí tu apunte").
- Componentes en `PascalCase`, hooks `useCamelCase`, archivos de componentes en `PascalCase.tsx`.
- Sin `any`. Los tipos de la API salen de los esquemas Zod de `packages/shared`.
- Componentes chicos, una responsabilidad por componente. Preferir shadcn/ui antes que CSS propio.
- Toda pantalla debe funcionar bien en 360 px de ancho y tener estados de carga, vacío y error.
- Accesibilidad básica: etiquetas, foco visible, contraste suficiente.
- Errores de la API con formato uniforme: `{ error: { code, message } }`.
- Tests para la lógica de negocio (puntos, moderación, permisos) y para los endpoints críticos.

## 7. Seguridad (no negociable)

- **Archivos subidos:** validar tipo por contenido (no solo extensión), limitar tamaño (25 MB por archivo, ajustable), tipos permitidos (PDF, imágenes, ZIP), renombrar con identificador único y calcular SHA-256 (también para detectar duplicados). Nunca ejecutar ni servir archivos como código.
- Guardar los archivos **fuera de cualquier carpeta pública**; se sirven solo a través de la API.
- Escaneo con ClamAV antes de aprobar un aporte *(a partir de la Semana 9)*.
- Rutas protegidas por rol (`user`, `moderator`, `admin`). Verificar permisos en el backend, nunca solo en el frontend.
- Contenido premium y recursos restringidos: la autorización se comprueba siempre en el backend. Si el usuario no cumple los requisitos (`is_donor` o `points >= PREMIUM_THRESHOLD`), la API nunca debe exponer los datos protegidos (explicaciones, código de resolución, archivos) en el payload JSON; no confiar en ocultarlo en el frontend.
- Sin contraseñas propias: login con Google. Sesiones con cookie `httpOnly`, `secure`, `sameSite`.
- Protección contra abuso: rate limiting en login, subida y reportes. CORS restringido al dominio propio.
- Variables sensibles solo en `.env` (nunca en el repo). Mantener un `.env.example`.
- Consultas siempre parametrizadas a través del ORM. Escapar toda salida que muestre contenido de usuarios.
- Datos personales mínimos (Ley 25.326). Permitir **alias** en lugar del nombre real en el ranking y borrar la cuenta.
- Respetar derechos de autor: botón "Reportar" en cada recurso y proceso de retiro rápido.

## 8. Modelo de datos (resumen inicial)

### Tablas principales

- `users`: id, google_id, email, name, last_name, alias, avatar_url, career_id, role, points, is_donor, created_at
  - `role`: `user` | `moderator` | `admin`
  - `is_donor`: booleano, se activa manualmente por el admin cuando el usuario realiza una donación
- `careers`: id, name, slug, description, duration_years
- `subjects`: id, name, slug, description, cover_image_url, year, module, career_id (FK), resource_count (campo calculado/desnormalizado), created_at, updated_at
  - `module`: número de cuatrimestre/módulo (ej: módulo 2 = segundo cuatrimestre)
  - `year`: año de la carrera (ej: 1, 2, 3)
  - `cover_image_url`: foto de perfil de la materia para hacerla más estética
  - `resource_count`: se recalcula automáticamente al aprobar/rechazar aportes
  - Una materia puede pertenecer a **varias carreras** mediante la tabla `subject_careers`
- `subject_careers`: subject_id (FK), career_id (FK) — relación N:M entre materias y carreras
- `subject_prerequisites`: subject_id (FK), prerequisite_id (FK) — relación N:M para correlatividades previas entre materias con foreign keys reales a `subjects.id` (evita IDs huérfanos)
- `subject_sections`: id, subject_id (FK), name, slug, order, is_premium — secciones dentro de una materia (Programa, Bibliografía, Apuntes, Teoría, Trabajos Prácticos, etc.)
  - `is_premium`: si es verdadero, solo acceden usuarios con reputación suficiente o donantes
- `resources`: id, subject_id (FK), section_id (FK), type (`theory` | `summary` | `practice` | `exam` | `video` | `notes` | `code` | `bibliography` | `syllabus`), title, description, file_id | external_url, author_id, status (`pending` | `approved` | `rejected`), views, is_premium, created_at, updated_at
  - `is_premium`: hereda de la sección o se fuerza individualmente
- `files`: id, storage_key, sha256, size, mime_type, original_name, scanned_at, scan_result
  - `scan_result`: `pending` | `clean` | `infected` (para ClamAV en semanas 9+)
- `submissions`: id, resource_id, moderator_id, decision, reason, created_at
- `ratings`: user_id, resource_id, useful
- `favorites`: user_id, resource_id
- `reports`: id, resource_id, user_id, reason, status
- `point_events`: id, user_id, resource_id, points, reason, created_at
  - `points`: valor entre 10 y 25, asignado por el moderador al momento de aprobar el aporte
- `donations`: id, user_id, amount, currency, payment_ref, confirmed_at, confirmed_by (admin user_id)

### Estructura de secciones de Programación 1 (ejemplo canónico)

```
Programación 1
├── Programa de la materia          (is_premium: false)
├── Bibliografía sugerida           (is_premium: false)
├── Apuntes                         (is_premium: false)
├── Teoría de la cátedra            (is_premium: false)
└── Trabajos Prácticos              (is_premium: true)  ← solo donantes / alta reputación
    ├── TP 1 — Enunciado            (siempre visible)
    │   └── Resolución paso a paso  (is_premium: true)
    ├── TP 2 — Enunciado
    │   └── Resolución paso a paso
    └── ...
```

### Prácticos interactivos (Programación 1)

- `practicals`: id, subject_id (FK), number, title, pdf_enunciado_file_id (FK), github_repo_url, created_at
- `practical_exercises`: id, practical_id (FK), number, title, description
- `exercise_steps`: id, exercise_id (FK), order, title, explanation (markdown), code_snippet (texto), language (`c` | `pseudo`), created_at
  - Cada paso muestra en la UI un panel izquierdo con la explicación y un panel derecho con el código resaltado (Shiki), simulando un editor.
  - La secuencia de pasos construye la solución de forma incremental y didáctica.
  - **Acceso restringido (protección estricta en backend):** solo se muestra el contenido de los pasos si `user.is_donor === true` o `user.points >= PREMIUM_THRESHOLD` (constante configurable en `.env`, valor inicial: 500 puntos). **La API nunca debe enviar `explanation` ni `code_snippet` en el JSON a usuarios sin acceso** (se omiten o se retornan como `null` con flag `is_locked: true`). Ocultar el código solo en el frontend es una falla de seguridad inadmisible, ya que quedaría visible en la pestaña de red (Network) del navegador.

### Notas de seguridad sobre archivos de código (C)

- Los archivos `.c`, `.h` y similares **nunca se ejecutan en el servidor**. Se tratan como texto plano o PDF.
- El código de las resoluciones se almacena en la tabla `exercise_steps.code_snippet` (columna de texto), no como archivo ejecutable.
- Si en el futuro se sube un `.zip` con código fuente, se extrae, se valida cada archivo (tipo, tamaño) y se guarda como texto, nunca con permisos de ejecución.
- Archivos desconocidos o con extensiones peligrosas (`.exe`, `.sh`, `.bat`, `.py`, etc.) son rechazados en la capa de validación de la API, sin importar lo que diga el MIME type declarado.
- El directorio de storage nunca es accesible vía HTTP directamente; todo pasa por la API con validación de permisos.

Los puntos se otorgan **solo cuando un moderador aprueba** el aporte.

## 9. Roadmap semanal

**Estado actual: Semana 3** *(actualizar al terminar cada semana/fase)*

Cada semana tiene un objetivo, tareas y un criterio de "terminado". Al empezar una semana, el dueño te pedirá dividirla en pasos más pequeños. No avances a la siguiente hasta que se cumpla el criterio.

### Semana 1: Base del proyecto ✅ — verificada por el dueño (2026-11-18)
- [x] Monorepo con pnpm, TypeScript estricto, ESLint y Prettier
- [x] `apps/web` con Vite, React, Tailwind y shadcn/ui
- [x] `apps/api` con Fastify y endpoint `GET /health` (con cierre graceful en SIGTERM/SIGINT)
- [x] `docker-compose.yml` con PostgreSQL, api y web (healthchecks en compose, imágenes con versión fija, sin root)
- [x] `.env.example` y README con instrucciones de arranque

**Decisiones de entorno tomadas en esta semana:**
- Sistema operativo del servidor: **Linux**.
- Runtime de contenedores: **Podman** (compatible con Docker CLI). Plugin de Compose instalado en `~/.docker/cli-plugins/docker-compose` (binario oficial de `github.com/docker/compose`, verificado con SHA-256).
- Puerto web publicado **solo en loopback** (`127.0.0.1:${WEB_PORT:-8080}:8080`) en producción.
- `docker-compose.dev.yml` sobrescribe el compose principal para publicar Postgres en `127.0.0.1:5432` durante el desarrollo local.
- Imagen Nginx: `nginx/nginx-unprivileged:1.30.6-alpine` (namespace actualizado de `nginxinc/` a `nginx/`).
- `CORS_ORIGIN` no tiene valor por defecto en producción; debe setearse explícitamente en `.env`.
- `HEALTHCHECK` de contenedores definido en `docker-compose.yml` (no en los Dockerfiles) para garantizar compatibilidad con Podman/OCI.

**Terminado cuando:** `docker compose up` levanta todo y la web muestra una pantalla inicial que consulta `/health`.

---

### Semana 2A: Base de datos y catálogo (backend) ✅ — completada (2026-11-18)

**Objetivo:** esquema completo de la base de datos con soporte para materias enriquecidas, correlativas, secciones y prácticos, migraciones, seed y endpoints de lectura básicos.

- [x] Esquema Drizzle con todas las tablas del modelo de datos (sección 8): `careers`, `subjects`, `subject_careers`, `subject_prerequisites`, `subject_sections`, `resources`, `files`, `practicals`, `practical_exercises`, `exercise_steps`, `users` (esqueleto sin auth)
- [x] Migraciones generadas y aplicadas con `pnpm db:migrate` (conectado a Supabase PostgreSQL)
- [x] Seed con: carrera "Programación", materia "Programación 1" (módulo 2, año 1, con foto placeholder), secciones canónicas (Programa, Bibliografía, Apuntes, Teoría, Trabajos Prácticos), correlativas de ejemplo (vía `subject_prerequisites`), un práctico de ejemplo con 2 ejercicios y 3 pasos cada uno (`pnpm db:seed`)
- [x] Endpoints de lectura: `GET /careers`, `GET /careers/:slug/subjects`, `GET /subjects/:slug`, `GET /subjects/:slug/sections`, `GET /sections/:id/resources`, `GET /practicals/:id` (con filtrado backend de campos premium si no cumple requisitos)
- [x] Variable de entorno `PREMIUM_THRESHOLD` (puntos mínimos para ver contenido premium), valor por defecto 500

**Terminado cuando:** la API devuelve el catálogo desde PostgreSQL mediante migraciones y seed, incluyendo Programación 1 con sus secciones, correlativas y práctico de ejemplo, con protección de campos premium garantizada desde el backend.

---

### Semana 2B: Almacenamiento, importación y validación de archivos ✅ — completada (2026-11-18)

**Objetivo:** capa de almacenamiento local desacoplada, script de importación masiva y validación estricta de seguridad en archivos.

- [x] Interfaz `StorageProvider` con implementación `LocalDisk` (guardar archivos fuera de carpetas públicas, renombrar con UUID, calcular SHA-256)
- [x] Script `scripts/import-files.ts` para importar archivos desde una carpeta local a la estructura de storage y registrarlos en la base (`pnpm import-files`)
- [x] Validación de tipos de archivo en la API por contenido/magic bytes (rechazar `.exe`, `.sh`, `.bat`, `.py`, etc. por contenido real, no solo extensión)
- [x] Tests unitarios/integración para `StorageProvider` y validador de archivos

**Terminado cuando:** los archivos importados quedan guardados en disco seguro con UUID y SHA-256, registrados en la base de datos, y los archivos ejecutables/peligrosos son rechazados por contenido real.

---

### Semana 3: Catálogo (frontend)

**Objetivo:** navegación completa desde la portada hasta la lista de recursos de una materia.

- [ ] Pantalla de inicio con selector de carrera (card con foto, nombre y descripción)
- [ ] Navegación carrera → módulo/año → materia → secciones → recursos
- [ ] Card de materia con foto de perfil, nombre, módulo, año, correlativas y contador de recursos
- [ ] Página de materia con sus secciones y los recursos de cada una agrupados por tipo
- [ ] Indicador visual de contenido premium (candado) en secciones y recursos restringidos
- [ ] Diseño mobile first (360 px), modo oscuro, estados de carga, vacío y error
- [ ] Página de materia con descripción y correlativas navegables

**Terminado cuando:** desde el celular se llega a la lista de recursos de Programación 1 en 3 toques como máximo.

---

### Semana 4: Visor de PDFs y videos

**Objetivo:** ver el material sin salir de la app.

- [ ] Endpoint `GET /files/:id` que sirve archivos desde el storage con control de acceso (verifica rol y si el recurso es premium)
- [ ] Visor de PDF embebido (react-pdf) con descarga y contador de vistas
- [ ] Videos con enlace de YouTube embebido
- [ ] Indicador de "nuevo" (menos de 7 días) y "actualizado"

**Terminado cuando:** un PDF de Programación 1 se ve dentro de la app en menos de 3 segundos en conexión móvil normal.

> **Hito:** mostrarle la app a 5 o 10 compañeros y juntar feedback antes de seguir.

---

### Semana 5: Búsqueda y filtros

- [ ] Búsqueda global por título, materia y tipo
- [ ] Filtros combinables: carrera, año/módulo, materia, tipo, sección
- [ ] Orden por recientes, más vistos y mejor valorados

**Terminado cuando:** se encuentra un recurso por nombre en menos de 30 segundos.

---

### Semana 6: Usuarios y administración mínima

- [ ] Login con Google y sesiones seguras (cookie httpOnly)
- [ ] Perfil: nombre, apellido, alias, foto, carrera
- [ ] Roles (`user`, `moderator`, `admin`) con permisos en el backend
- [ ] Favoritos
- [ ] Suscripción a materias y notificaciones: el usuario puede suscribirse a una materia y habilitar un toggle para recibir un email y/o notificación en su cuenta cada vez que se agregue un nuevo recurso a esa materia
- [ ] **Panel de admin** para gestión de contenido:
  - Crear/editar/eliminar carreras, materias y secciones
  - Subir archivos y asignarlos a una sección (drag & drop o selector)
  - Crear/editar/eliminar prácticos, ejercicios y pasos de resolución
  - Vista de árbol del contenido de cada materia (tipo explorador de archivos)
  - Marcar recursos y secciones como premium
- [ ] Gestión de donantes: el admin puede marcar `is_donor = true` a un usuario

**Terminado cuando:** el admin puede cargar un PDF a Programación 1 desde el panel, crear un paso de resolución de un ejercicio y marcarlo como premium.

---

### Semana 7: Prácticos interactivos (Programación 1)

**Objetivo:** la experiencia core de resolución paso a paso de los trabajos prácticos de Programación 1 (C).

- [ ] Página de práctico: lista de ejercicios del TP con su enunciado (PDF embebido o texto)
- [ ] Vista de ejercicio con layout de dos paneles: explicación a la izquierda, código a la derecha
- [ ] Los pasos se navegan secuencialmente (botones "Anterior" / "Siguiente")
- [ ] El código se acumula paso a paso (cada paso agrega o resalta las líneas nuevas)
- [ ] Resaltado de sintaxis con Shiki para C
- [ ] Botones "Copiar código" y "Ver en GitHub" (si hay repo vinculado)
- [ ] Guard de acceso: si el usuario no es donante y tiene menos de `PREMIUM_THRESHOLD` puntos, se muestra el enunciado pero los pasos de resolución están bloqueados con mensaje explicativo y CTA para donar o contribuir material
- [ ] Integración opcional con repo de GitHub: sincronizar `code_snippet` desde archivos `.c` del repo (script manual por ahora)

**Terminado cuando:** un usuario con acceso puede navegar el TP 1 de Programación 1 paso a paso en el celular, ver el código con resaltado y copiarlo.

---

### Semana 8: Despliegue y lanzamiento beta (cierre del MVP)

- [ ] Caddy y Cloudflare Tunnel con dominio propio y HTTPS
- [ ] Arranque automático tras reinicios o cortes de luz
- [ ] Backups automáticos de la base de datos y los archivos, con restauración probada
- [ ] Monitoreo con alerta al celular
- [ ] Política de privacidad, términos y botón de reportar
- [ ] Lanzamiento con Programación 1 completa y al menos una materia más de primer año

**Terminado cuando:** la app es accesible por internet con el dominio propio y se restaura un backup con éxito.

---

### Semana 9: Búsqueda avanzada y experiencia pulida

- [ ] Búsqueda full-text en PostgreSQL sobre títulos, descripciones y nombres de materia
- [ ] Filtros por sección y por tipo dentro de una materia
- [ ] Mejoras de UX basadas en el feedback del hito de la semana 4

---

### Semanas 10 y 11: Aportes y moderación

- [ ] Formulario de aporte (archivo o enlace, carrera, materia, sección, tipo, título, descripción)
- [ ] Estados `pending`, `approved`, `rejected` con motivo
- [ ] Panel de moderación con cola, vista previa y decisión (aprobación incluye selector de puntos: 10 a 25)
- [ ] Detección de duplicados por hash SHA-256
- [ ] Escaneo con ClamAV (integrar en el flujo de aprobación)
- [ ] Botón "Reportar" en cada recurso

**Terminado cuando:** un usuario sube un aporte, un moderador lo aprueba y aparece publicado en la materia correcta.

---

### Semanas 12 y 13: Puntos, ranking y donaciones

- [ ] Reglas de puntos, otorgados solo tras la aprobación del aporte
- [ ] Valoraciones de utilidad con topes y reglas anti-abuso
- [ ] Ranking por carrera, por materia y por cuatrimestre, con opción de alias
- [ ] Niveles e insignias básicas
- [ ] Flujo de donación (manual por ahora: el dueño confirma y el admin activa `is_donor`)
- [ ] Desbloqueo automático de contenido premium al alcanzar `PREMIUM_THRESHOLD` puntos

**Terminado cuando:** un aporte aprobado suma puntos, el usuario aparece en el ranking y un donante ve los prácticos resueltos.

---

### Después
Sección para ingresantes, calendario académico, banco de parciales, expansión a otras materias de programación (Laboratorio 1 y 2), búsqueda dentro del contenido de PDFs y migración a VPS según los disparadores de la sección 10.

## 10. Hosting local y migración

- El servidor corre en la PC del dueño. Todo debe quedar en contenedores para poder moverlo.
- Videos: nunca alojarlos en el servidor, solo enlaces a YouTube.
- Acceder al disco **siempre** a través de `StorageProvider`, para poder pasar a S3 o Cloudflare R2 cambiando la implementación.
- Migrar a un hosting pago cuando: los ingresos cubran un VPS básico, haya más de dos caídas por cuatrimestre, o la subida de internet se sature.

## 11. Fuera de alcance por ahora

App nativa iOS/Android (la PWA alcanza), chat o red social propia, marketplace de clases particulares, expansión a otras facultades, búsqueda dentro del contenido de los PDFs, ejecución de código C en el servidor (nunca: solo se muestra como texto con resaltado).

## 12. Decisiones tomadas

Registradas para que los agentes no vuelvan a preguntar:

- **Puntos por aporte aprobado:** entre 10 y 25 puntos según calidad e interés para la plataforma (lo asigna el moderador al aprobar, dentro de ese rango). No hay puntuación fija.
- **`PREMIUM_THRESHOLD`:** 500 puntos. Configurable vía `.env`; no cambiar el valor por defecto sin confirmación del dueño.
- **Correlativas:** solo informativas. No bloquean la navegación ni el acceso a ningún recurso. Se muestran como lista de materias vinculadas en la página de cada materia.
- **Foto de perfil de materia:** la sube el admin desde el panel. Siempre debe existir una imagen de fallback/placeholder (SVG o PNG genérico) para evitar errores visuales si la foto no carga.
- **Flujo de donación:** manual por ahora. El dueño confirma el pago y un admin activa `is_donor = true`. No se integra procesador de pagos en el MVP.

## 13. Decisiones pendientes (no asumir, preguntar al dueño)

- Backend definitivo (Fastify propuesto) y librería de autenticación.
- Cantidad y peso total de los archivos actuales, para dimensionar el disco.
- Política exacta de contenido aceptable (derechos de autor) y licencia de los aportes.
- Si el ranking muestra nombre real o solo alias por defecto.
- Otras materias de programación práctica (Laboratorio 1 y 2): ¿cuándo se incorporan y quién carga el material?
