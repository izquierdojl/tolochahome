# AGENTS.md — TolochaHome

## 1. Proyecto

Startpage autoalojada por usuario para usar como página principal en navegadores de PC y móvil.

- Grupos y favoritos a modo de speed dial, con previsualización.
- Importación / exportación de marcadores.
- Barra de búsqueda directa (Google, Wikipedia, DuckDuckGo + buscadores configurables).
- Modo claro / oscuro automático (sigue `prefers-color-scheme`, conmutador manual).
- Control de usuarios, con posibilidad de cerrar nuevos registros (`REGISTRATION_ENABLED=false`).
- Responsive (móvil y PC).
- Stack: Node.js + Vite + React. Base de datos SQLite sencilla y rápida
  (`apps/api`: Express 5 + Drizzle/better-sqlite3; `apps/web`: React + Vite + Tailwind).
- Look & Feel como `tolocharadio`: paleta pine/ocre, variables CSS `--surface/--foreground/--brand`,
  `data-theme="dark"|"light"`, fondo con degradados fijos. Reutilizar `apps/web/src/index.css` de referencia.
- Instalación vía Docker + proxy inverso (ver `docs/despliegue.md`). Imagen publicada en GHCR.

## 2. Reglas generales

- Hablar y escribir textos (UI, commits, docs) en **español**.
- No publicar secretos: `.env` está gitignored; no comitearlo ni exponerlo.
- No empezar implementaciones nuevas sin que exista un change OpenSpec propuesto.
- Al terminar una tarea o un ajuste: `npm run verify:fast` (typecheck + lint + tests
  afectados por los cambios sin commitear). Para probar archivos concretos:
  `npm test -- groups cita` (filtra por parte del nombre del archivo de test).
- Batería completa de tests (`npm test`) si hay dudas sobre a qué afecta el cambio o si
  toca algo común: esquema o migraciones (`apps/api/src/db`, `apps/api/drizzle`), sesión y
  autenticación, `app.ts`, `apps/api/test/helpers.ts` o componentes compartidos. `--changed`
  no ve los archivos que los tests no importan: un cambio solo en una migración `.sql`
  ejecuta 0 tests.
- `npm run verify` (typecheck + lint + test + build) se ejecuta una vez, con el código
  definitivo, antes de cerrar el change. Si después cambia el código, repetir lo afectado.
- Los retoques mínimos de un trabajo en curso (un texto, un dato que se muestra) los hace
  el agente principal directamente, sin lanzar un subagente ni repetir `npm run verify`
  completo. Si cambian lo que dice una especificación, actualizarla también.
- Mantener `npm audit` sin vulnerabilidades altas/críticas en producción. Dependabot
  propone las actualizaciones cada semana y CI ejecuta la auditoría.
- Confirmar en Docker los cambios del backend una vez, con el código definitivo, antes de
  cerrar el change: `docker compose up --build -d` + smoke (`/api/v1/health` y `/` sirve
  la web).
- **Archivar = commitear TODO incluido código.** Al archivar un change, los cambios de código
  (componentes, CSS, etc.) DEBEN estar commiteados en la rama de trabajo **antes** del merge a `dev`.
  No commitear solo los openspec y el bump: verificar con `git status` que no quedan archivos sin commitear.

## 3. Estructura

```
apps/
├── api/    API REST Express 5 (TypeScript, zod, drizzle-orm + better-sqlite3, jose, bcryptjs)
└── web/    Interfaz React (Vite, Tailwind 4, React Router, TanStack Query, Zustand)
openspec/
├── specs/      Especificaciones archivadas
└── changes/    Changes activos <tipo>-<id8>-<slug>/ (proposal.md, tasks.md, specs/, meta.yaml)
scripts/
├── new_change.sh      Crea changes (DEFAULT_BRANCH=dev)
├── spec_id.py         Genera id8 hex único
├── check_changes.sh   Valida meta.yaml (CI)
├── version.js         Fija o comprueba la versión única del proyecto
├── release-plan.js    Decide tag/release al publicar en main
└── bump.js            Calcula y aplica la siguiente versión (sin commit ni tag)
docs/
├── instalacion.md  Requisitos, arranque local, variables de entorno
├── despliegue.md   Docker, GHCR y proxy inverso (obligatorio leer para exponer)
├── arquitectura.md Monorepo, almacenamiento, sesiones
├── api.md          OpenAPI y endpoints
└── desarrollo.md   Comandos, CI/CD y versionado
```

## 4. Base de datos (previsto)

SQLite vía Drizzle. Tablas previstas (se concretan en cada change, un change = una capacidad):

- `users`, `refresh_tokens`, `password_reset_tokens`
- `groups` (id, user_id, nombre, orden)
- `bookmarks` (id, group_id, user_id, titulo, url, icono/preview, orden, visitas)
- `search_engines` (id, user_id, nombre, url_template, alias, orden, por defecto)

Migraciones automáticas al arrancar la API (`npm run db:migrate` manual en `@tolochahome/api`).

## 5. Sesiones y API (previsto, heredado de tolocharadio)

- Access token JWT (15 min) en memoria + cookie httpOnly `tolocha-refresh` rotatoria.
- `REGISTRATION_ENABLED=false` cierra el registro pero mantiene login.
- Prefijo API: `/api/v1` (`/health`, `/auth/*`, `/groups`, `/bookmarks`, `/search-engines`, `/import`, `/export`).
- La API sirve el frontend compilado (`STATIC_DIR`) con fallback SPA. En desarrollo, Vite hace proxy de `/api`.

## 6. Frontend (previsto)

- Rutas: `/` (startpage), `/login`, `/registro`, `/perfil` + gestión de grupos/favoritos (RequireAuth).
- Speed-dial responsive (grid), previsualización (favicon / og:image cacheada o letra inicial).
- Búsqueda: input central con motor seleccionable (`g`, `w`, `d` + personalizados), `Enter` abre en misma/pestaña nueva.
- Tema: `data-theme` en `<html>`, `auto|light|dark` en localStorage, por defecto `auto` (media query).
- Import/export: Netscape HTML + JSON propio.

## 7. Flujo de trabajo OpenSpec

Toda funcionalidad empieza como change en `openspec/changes/` creado con
`scripts/new_change.sh <tipo> "<título>" [rama]`. El flujo de `/opsx-propose` lo hace él mismo:
pregunta tipo, título y rama si faltan (al inicio o tras explorar) y ejecuta el script;
no hace falta correrlo antes de proponer.

Tipos (clasificación del change): `feature | bug | docs | infra | refactor | test | chore`.

Nombre del change: `<tipo>-<id8>-<slug>`, p. ej. `feature-a3f9c21b-alta-grupos`.
El `id8` son 8 hex únicos estilo git, generados por `scripts/spec_id.py`.

Metadata obligatoria en `meta.yaml` dentro del change: `tipo`, `id`, `titulo`, `autor` (git user),
`fecha` (ISO 8601 con zona horaria), `branch`. La valida `scripts/check_changes.sh` (se ejecuta en CI).

Ramas: `main` = producción; `dev` = integración y destino de todos los PR. Cada change declara
`branch: dev` (trabajo directo sobre `dev`) o `branch: feature` (rama `feature/<tipo>-<id8>-<slug>`
con PR a `dev`). El usuario lo define por change; el defecto es `dev` y se configura en
`scripts/new_change.sh` (`DEFAULT_BRANCH`).

Archivar un change = commitear TODO (código + specs) en la rama de trabajo antes del merge.
Verificar con `git status` que no queda nada sin commitear.

Sincronizar todowrite con el plan: el panel lateral "Todo" solo refleja la herramienta todowrite
y no se actualiza solo. Al aplicar un change, inicializar todowrite con las tareas del `tasks.md`
y actualizarla tras completar cada tarea (mismo estado que el checkbox `- [ ]` → `- [x]`;
la tarea en curso como `in_progress`). Nunca dejar la lista en el estado de llamadas anteriores.

Los cambios pequeños se archivan pronto: un change = una capacidad. Los módulos fundacionales
(Seguridad/auth, Grupos, Favoritos/bookmarks, Búsqueda, Import/export) van en changes separados.

## 8. Versionado y releases

Formato semver `X.Y.Z`. La versión se prepara en `dev` y se publica **automáticamente al fusionar en `main`**. Nunca se etiqueta ni se empujan tags a mano: el workflow `publish` se dispara con el push a `main`, espera a que el CI (`ci-ok`) esté en verde, construye, escanea con Trivy y prueba la imagen, la publica en GHCR (`:latest`, `:vX.Y.Z`, `:vX.Y` y `:node<versión>`), crea y sube el tag `vX.Y.Z` en el commit de merge y crea la release de GitHub.

- `feat` o tipo `feature` → `minor`; `fix`/`bug` → `patch`; `BREAKING CHANGE`/`!` → `major`.
- `infra`/`docs`/`refactor`/`test`/`chore` → `patch` salvo `BREAKING`.
- Flujo:
  1. Fusionar la rama de trabajo en `dev` (directo o con PR).
  2. En `dev`, subir la versión antes de abrir el PR a `main`: `node scripts/bump.js minor|patch|major` (o `npm run release:spec|fix|major`) o fijar una explícita con `npm run version:set -- X.Y.Z`. El script actualiza root, workspaces y `package-lock.json`, pero no crea commit ni tag.
  3. Commitear la versión en `dev` y abrir el PR `dev` → `main`; el check `version` de `ci` exige que supere la última etiqueta `v*`.
  4. Fusionar el PR en `main`: `publish` espera `ci-ok` y publica imagen, tag y release. Si falla a medias, relanzar `publish` (`gh workflow run publish.yml --ref main`) completa lo que falte sin duplicar tag o release; si el tag existe en otro commit o la versión no supera la última, falla antes de construir.
  5. Tras la release, fusionar `main` de vuelta en `dev`.
- `ci.yml` solo valida (`changes`, `version`, `quality`, `docker`, `ci-ok`); no publica ni escribe en `main`.
- `publish.yml` publica en cada push a `main` (y `workflow_dispatch` manual): una sola imagen, escaneo Trivy, smoke test, tags GHCR, tag `vX.Y.Z` y release de GitHub.
- GHCR: solo se publica desde `main`; no se publican `:pr-<n>` ni imágenes desde `dev`. La retención es manual: mantener las últimas 10 releases.
- `main` tiene el ruleset `main-ci`, que exige `ci-ok`. El usuario puede saltarlo si hace falta para una operación de release; ya no se usa deploy key.
- `node-image.yml` mantiene la base Node/Alpine de **la última release**: se ejecuta al cambiar `.nvmrc` o el workflow, a diario y a mano. Compara la última `24.x` y el digest de `node:24-alpine` con los labels de `:latest`; si cambia, reconstruye el tag de la última release (nunca `main`) y publica `:latest` y `:node<versión>`. Manual: `gh workflow run node-image.yml --ref main -f force=true`.
- `security.yml` escanea `:latest` a diario con Trivy y sube los resultados a code scanning (SARIF).
- Los skills de OpenSpec se regeneran con `openspec update`: las reglas de release viven aquí, en `AGENTS.md`, y se re-aplican a mano si un update las borra de algún skill.

Detalle operativo en `docs/desarrollo.md`.
