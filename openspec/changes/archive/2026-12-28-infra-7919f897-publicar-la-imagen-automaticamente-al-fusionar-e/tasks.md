- [x] Crear `scripts/version.js` y `scripts/release-plan.js` adaptados a TolochaHome y simplificar `scripts/bump.js` para no crear commit/tag
- [x] Añadir scripts `version:set` y `version:check` en `package.json`
- [x] Actualizar `ci.yml`: base de `paths-filter` en push, job `version` en PR a `main` y agregarlo a `ci-ok`
- [x] Sustituir `release.yml` por `publish.yml` con publicación automática al fusionar en `main`
- [x] Actualizar `AGENTS.md`, `docs/desarrollo.md` y `docs/despliegue.md`
- [x] Subir versión `0.18.0 → 0.18.1` con `npm run release:fix` y verificar `version:check`
- [x] Validar YAML, scripts y ejecutar `npm run verify`
- [x] Commitear en `dev`, abrir PR `dev` → `main`, fusionarlo y verificar publicación automática de `v0.18.1` y imagen en GHCR
- [x] Fusionar `main` de vuelta en `dev`

## Workflow follow-up

- Verificar tras la fusión la ejecución de `publish`, el tag `v0.18.1`, la release de GitHub y la imagen en GHCR.
- Fusionar `main` de vuelta en `dev` para mantener sincronizadas las ramas.
