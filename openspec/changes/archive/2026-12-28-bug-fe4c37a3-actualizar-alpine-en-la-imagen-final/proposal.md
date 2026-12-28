# Actualizar Alpine en la imagen final

## Resumen

La primera publicación automática de `v0.18.1` falló en el escaneo Trivy antes de publicar porque la imagen final heredaba `busybox 1.38.0-r9` de `node:24-alpine`, con `CVE-2026-124747` corregido en `1.38.0-r12`. El Dockerfile de TolochaRadio ya ejecuta `apk upgrade --no-cache` en la etapa de runtime para evitar que la base oficial desactualizada bloquee la publicación.

## Alcance

- Añadir `apk upgrade --no-cache` en la etapa `runtime` del `Dockerfile` antes de instalar `su-exec`.
- Mantener el mismo esquema de imagen y Node 24.

## Diseño

La actualización se hace solo en la etapa final para no alterar las etapas de compilación y para que la imagen publicada lleve los parches de seguridad disponibles de Alpine en el momento del build. Trivy vuelve a escanear la imagen antes de publicar; el workflow `publish` puede relanzarse para `0.18.1` sin subir versión porque el tag aún no se creó.

## Impacto

- `Dockerfile`: etapa de runtime.
- Sin cambios de aplicación ni dependencias npm.
