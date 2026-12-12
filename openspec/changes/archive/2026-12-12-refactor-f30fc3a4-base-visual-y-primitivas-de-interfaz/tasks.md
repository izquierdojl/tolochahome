# Tasks

## 1. Tokens y capa base

- [x] 1.1 Añadir a `apps/web/src/index.css` los tokens `--line-strong`, `--surface-soft`, `--danger`, `--danger-text`, `--shadow-sm` y `--shadow-md` en los cuatro bloques de tema y exponerlos en `@theme`; verificar con `npm run build --workspace @tolochahome/web` que las utilidades `text-danger-text`, `bg-surface-soft` y `border-line-strong` se generan, y comprobar con una herramienta de contraste que `--danger-text` da al menos 4,5:1 sobre `--surface` y `--surface-raised` en ambos temas.
- [x] 1.2 Cambiar `--font-sans` por la pila del sistema y añadir `@layer base` con `:focus-visible` (2 px, color de marca, separación de 2 px), `::selection` y scrollbar fina; verificar en el navegador que Tab muestra el anillo y el clic no, y en la pestaña Red que no se piden fuentes.
- [x] 1.3 Añadir los keyframes `fade-slide-down`, la clase `.aparecer` y la regla global `prefers-reduced-motion` (animaciones anuladas y transiciones a 0,01 ms); verificar emulando movimiento reducido en las DevTools.
- [x] 1.4 Sustituir el `theme-color` único de `index.html` por dos metas con `media`, y hacer que `aplicarTema`/`temaInicial` de `lib/tema.ts` fijen el color al elegir claro u oscuro y restauren las metas en `auto`; verificar con la emulación móvil de las DevTools leyendo el `content` de las metas en los tres temas.

## 2. Primitivas e iconos

- [x] 2.1 Crear `apps/web/src/components/ui/` con `BotonIcono`, `Boton`, `Tarjeta`, `Campo` y `Alerta` según design.md (decisión 3), con `aria-label` obligatorio en `BotonIcono`; verificar con `npm run typecheck --workspace @tolochahome/web`.
- [x] 2.2 Añadir a `Iconos.tsx` `IconoChevron`, `IconoArrastrar`, `IconoRecargar` e `IconoCheck` (trazo 1,8 y `currentColor`) y sustituir `▾` (SeccionGrupo, SeccionFeed, Gestion), `⠿` y `⟳` (Gestion) y `✓` (Gestion); verificar con `grep -rn "[▾⠿⟳✓]" apps/web/src` sin resultados.
- [x] 2.3 Crear `apps/web/src/hooks/usePopover.ts` y usarlo en `AppShell.tsx` para menú, tiempo y cita, manteniendo ids, `aria-*`, la exclusión mutua tiempo/cita y la devolución del foco con Escape; añadir `.aparecer` a los tres paneles; verificar en el navegador: abrir/cerrar con clic, clic fuera y Escape (el foco vuelve al botón), y que abrir la cita cierra el tiempo y al revés.

## 3. Migración de pantallas

- [x] 3.1 Migrar los botones y enlaces de icono de `AppShell`, `Home`, `SeccionGrupo` y `BarraGrupos` a `BotonIcono`/`claseIcono` sin cambiar textos ni etiquetas ARIA; verificar con `git diff` que no cambian handlers ni `aria-*`, y en el navegador el hover en escritorio y el deslizamiento táctil entre grupos en modo móvil.
- [x] 3.2 Migrar `Gestion`, `GestionMotores`, `GestionCiudades`, `GestionFeeds`, `Config`, `Feeds` y `SeccionFeed` a `BotonIcono`/`Boton`/`Campo`; verificar en el navegador que el arrastre de grupos y favoritos sigue funcionando con ratón y con emulación táctil.
- [x] 3.3 Sustituir todos los errores en `text-ochre-600` por `Alerta` o `text-danger-text`, incluidos el indicador «Error» y el aviso de `SeccionFeed`; verificar con `grep -rn "ochre-600" apps/web/src` que solo quedan usos que no son error, y en el navegador un login fallido en tema oscuro.
- [x] 3.4 Migrar los formularios de `Login`, `Registro` y `Perfil` a `Campo` y `Boton` sin cambiar su estructura; verificar en el navegador un login correcto y uno fallido.
- [x] 3.5 Documentar en `docs/arquitectura.md` (apartado «Interfaz») los tokens, las primitivas de `components/ui/` y la regla de movimiento reducido; verificar que los nombres documentados coinciden con los del código.

## 4. Verificación e integración

- [x] 4.1 Ejecutar `npm run verify` y `openspec validate refactor-f30fc3a4-base-visual-y-primitivas-de-interfaz --type change --strict`; verificar que ambos terminan sin errores.
- [x] 4.2 Revisión manual en el navegador: portada, gestión, config, feeds y login a 320, 360 y 1280 px, en tema claro y oscuro, solo con teclado y con movimiento reducido; verificar que la cabecera no se solapa, que todo control enfocable muestra el anillo y que no ha cambiado ningún comportamiento.
- [x] 4.3 Revisar `git status` y `git diff --stat`: solo deben aparecer ficheros de `apps/web`, `docs/` y este change, sin cambios en `package.json` ni `package-lock.json`.

## Workflow follow-up

- Archivar el change commiteando todo (código + specs) en `dev` y comprobando con `git status` que no queda nada pendiente.
