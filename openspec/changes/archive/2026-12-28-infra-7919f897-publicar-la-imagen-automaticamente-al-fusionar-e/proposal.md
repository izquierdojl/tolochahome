# Publicar la imagen automáticamente al fusionar en main

## Resumen

En TolochaHome la publicación de la imagen solo se disparaba con tags `v*` creados a mano después de fusionar en `main`; fusionar un PR en `main` no publicaba nada. Se adopta el mismo flujo que `tolochatracks-web` y `tolocharadio`: la versión se sube en `dev` antes del PR a `main`, el CI exige una versión nueva y la fusión en `main` publica automáticamente imagen, tag y release.

## Alcance

Entra:

- Scripts `scripts/version.js` (`set`/`check`), `scripts/release-plan.js` y simplificación de `scripts/bump.js` para actualizar versión sin crear commit ni tag.
- `ci.yml`: `base` explícito en `dorny/paths-filter` para pushes, job `version` en PR a `main` y agregado a `ci-ok`.
- Workflow `publish.yml` (sustituye a `release.yml`): disparo en `push` a `main` y `workflow_dispatch`, espera `ci-ok`, construye/escanear/prueba la imagen, publica en GHCR `:latest`, `:vX.Y.Z`, `:vX.Y` y `:node<versión>`, crea y sube el tag `vX.Y.Z` y la release de GitHub.
- Documentación (`AGENTS.md`, `docs/desarrollo.md`, `docs/despliegue.md`).
- Versión `0.18.0 → 0.18.1` en `dev` para estrenar el flujo.

No entra:

- Cambios de aplicación, API o esquema.
- Cambiar el esquema de tags de GHCR ni la versión de Node (24).
- Modificar `node-image.yml` o `security.yml` más allá de comentarios.

## Diseño

- La versión vive en `package.json` raíz, workspaces y `package-lock.json`. `scripts/version.js check` compara con la última etiqueta `v*` y valida la sincronía; el job `version` lo ejecuta en PR a `main`.
- `publish.yml` corre en cada push a `main`, espera al check `ci-ok` y llama a `scripts/release-plan.js`: si el tag `vX.Y.Z` existe en otro commit o la versión no supera la última publicada, falla antes de construir la imagen; si falta tag o release, los crea tras publicar la imagen.
- La publicación mantiene el esquema de tags existente (`:latest`, `:vX.Y.Z`, `:vX.Y`, `:node<versión>`) y añade la creación de la release de GitHub como en los repos hermanos.
- `paths-filter` necesita `base` explícito en push usando `github.event.before`; si no, al ser `dev` la rama predeterminada, compara `dev...main` y un merge en `main` detecta 0 cambios.

## Impacto

- Workflows: `.github/workflows/ci.yml`, `.github/workflows/publish.yml` (nuevo), `.github/workflows/release.yml` (eliminado), `.github/workflows/security.yml` (comentario).
- Scripts: `scripts/version.js`, `scripts/release-plan.js`, `scripts/bump.js`.
- `package.json` y `package-lock.json` (scripts y versión `0.18.1`).
- Documentación: `AGENTS.md`, `docs/desarrollo.md`, `docs/despliegue.md`.
