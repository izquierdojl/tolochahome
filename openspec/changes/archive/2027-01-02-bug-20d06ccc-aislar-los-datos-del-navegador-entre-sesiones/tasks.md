# Tasks

## 1. Limpieza al terminar la sesión

- [x] 1.1 Reproducir en el navegador, con dos cuentas y las consultas de la segunda retenidas, que se ven los datos de la primera; verificar dejando anotado lo observado.
- [x] 1.2 Crear `apps/web/src/lib/sesion.ts` con la limpieza de consultas y mutaciones en espera (design, decisión 1) y activarla en `main.tsx`; verificar repitiendo 1.1, que ahora muestra la carga, y que recargar con sesión iniciada funciona igual.
- [x] 1.3 Remontar el contenido de las rutas al terminar una sesión (design, decisión 2); verificar el cambio de cuenta desde otra pestaña, la redirección al salir y el inicio de sesión hacia el destino pedido.

## 2. Reintento común

- [x] 2.1 Mover `conSesion` a `lib/sesion.ts` con la comprobación de sesión y usarlo en los cinco hooks (design, decisión 3); verificar con `npm run verify:fast` que queda una sola definición, y en el navegador que un token caducado del mismo usuario renueva y reintenta, y que con otro usuario dentro no se reintenta.
- [x] 2.2 Verificar en el navegador que un cambio en espera sin red no se envía tras salir y entrar con otra cuenta.
- [x] 2.3 Documentar en `docs/arquitectura.md` la limpieza entre sesiones; verificar que los nombres coinciden con el código.

## 3. Integración

- [x] 3.1 Ejecutar `npm run verify` y `openspec validate` del change con `--strict`; verificar que terminan sin errores y que `package.json` y `package-lock.json` no han cambiado.

## Workflow follow-up

- Archivar el change commiteando todo (código + specs) en `dev` y comprobando con `git status` que no queda nada pendiente.
