# Design

## Context

- `main.tsx` crea un `QueryClient` que vive tanto como la pestaña, y ninguna clave privada (`grupos`, `favoritos`, `frecuentes`, `feeds`, `motores`, `ciudades`, `tiempo`) incluye el usuario.
- `conSesion` está copiado en cinco hooks; tras un `401` renueva y reintenta con el token que haya en ese momento.
- `stores/auth.ts` cambia `usuario` al entrar, salir, caducar o renovar.
- `apps/web` no tiene ejecutor de tests.

## Goals / Non-Goals

**Goals:** que ningún dato ni petición cruce de una sesión a otra, también para las consultas que se añadan en el futuro.

**Non-Goals:** cambiar el flujo de autenticación o la API.

## Decisions

### 1. Vaciar la caché en vez de poner el usuario en las claves

`lib/sesion.ts` se suscribe al almacén de sesión, sin modificarlo. Cuando había un usuario y deja de ser el mismo, elimina las consultas y las mutaciones en espera. Se conservan solo las claves públicas o de arranque (`salud`, `cita`, `sesion`): al ser una lista de excepciones, una consulta nueva queda protegida por omisión. Añadir el usuario a cada clave se descarta porque obliga a recordarlo en cada hook y deja los datos antiguos en memoria.

Restaurar la sesión al cargar (de sin usuario a usuario) no limpia nada.

### 2. Remontar la aplicación al terminar una sesión

Eliminar una consulta no actualiza a quien ya la está mostrando, como ocurre si el cambio llega desde otra pestaña sin pasar por `/login`. `AppShell` (cabecera y página) lleva como `key` un contador de sesión que solo avanza cuando una termina; la cabecera también muestra datos privados. `resetQueries` se descarta porque relanzaría las consultas antes de que React conozca el nuevo estado.

### 3. Un solo `conSesion`

Pasa a `lib/sesion.ts`. Anota la sesión al empezar y, si al recibir el `401` o tras renovar ya es otra, devuelve el error sin reintentar.

### 4. Convivencia con el manejo táctil

La rama `propuesta/manejo-tactil-enlaces` ya trae `lib/sesion.ts` con `sesionActual`, `alCambiarDeUsuario` y `aislarSesiones`. Este change usa los mismos nombres para que la integración sea directa; la rama que llegue segunda resuelve el conflicto conservando este `conSesion` y sus propias limpiezas de avisos y reordenados.

## Risks / Trade-offs

- [Los cambios sin enviar de la sesión que termina se pierden] → Es el comportamiento buscado.
- [El remontaje descarta lo escrito en un formulario] → Solo ocurre al terminar la sesión.
- [Un guardado de varios pasos puede lanzar el siguiente ya con la cuenta nueva] → La API lo rechaza: el elemento no es de esa cuenta.
- [Sin tests automáticos en la web] → Cada escenario se reproduce en el navegador con dos cuentas.
