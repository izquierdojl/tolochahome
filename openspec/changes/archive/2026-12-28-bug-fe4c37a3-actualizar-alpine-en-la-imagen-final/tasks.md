- [x] Añadir `apk upgrade --no-cache` en la etapa `runtime` del `Dockerfile` antes de `apk add su-exec`
- [x] Verificar que `npm run verify` sigue en verde
- [x] Fusionar `dev` en `main` y comprobar que `publish` publica `v0.18.1` tras actualizar la imagen

## Workflow follow-up

- Verificar tras la fusión la ejecución de `publish`, el tag `v0.18.1`, la release y la imagen en GHCR.
- Fusionar `main` de vuelta en `dev`.
