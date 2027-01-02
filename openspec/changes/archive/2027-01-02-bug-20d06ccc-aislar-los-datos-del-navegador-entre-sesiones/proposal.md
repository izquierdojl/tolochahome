# Proposal

## Why

Al salir y entrar con otra cuenta en la misma pestaña, la web puede mostrar los grupos y enlaces del usuario anterior mientras no llegan los nuevos: la caché de datos no se vacía. Además, una petición pendiente de la sesión anterior puede repetirse con las credenciales de la nueva. Es un fallo de privacidad entre usuarios de una misma instancia.

## What Changes

- Al terminar una sesión (salir, caducar o pasar a otro usuario) la web descarta los datos privados que tenía en memoria.
- Las peticiones pendientes de una sesión no se envían ni se reintentan en la siguiente.
- El reintento tras un acceso caducado, hoy copiado en cinco hooks, pasa a un único sitio.

Fuera de alcance: cambios en la API, que ya aísla los datos por usuario, y las preferencias del dispositivo guardadas en el navegador (tema, tamaño, presentación).

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `auth`: nuevo requisito de aislamiento de los datos entre sesiones en el navegador.

## Impact

- `apps/web/src/lib/sesion.ts` (nuevo): reintento común y limpieza al terminar la sesión.
- `apps/web/src/hooks/`: `useBookmarks`, `useGroups`, `useFeeds`, `useBusqueda` y `useCiudades` usan el reintento común.
- `apps/web/src/main.tsx` y `App.tsx`: activan la limpieza y remontan la página.
- Sin cambios en la API ni en la base de datos, y sin dependencias nuevas.
- Toca la gestión de la sesión, por lo que requiere aprobación humana.
- Coincide en `lib/sesion.ts` y `useBookmarks.ts` con la rama `propuesta/manejo-tactil-enlaces`.
