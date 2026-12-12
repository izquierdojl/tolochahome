# Tasks

> Requisito previo: `refactor-f30fc3a4-base-visual-y-primitivas-de-interfaz` aplicado (tokens, `Tarjeta` y regla de movimiento reducido).

## 1. Monograma y fondos

- [x] 1.1 Crear `apps/web/src/lib/monograma.ts` con `tonoDe(dominio)` (FNV-1a sobre el dominio en minúsculas y sin `www.`, módulo 8); verificar en la consola del navegador que `ejemplo.com` y `www.ejemplo.com` dan el mismo tono y que ocho dominios distintos reparten varios tonos.
- [x] 1.2 Añadir a `index.css` `--mono-0…7` y `--mono-fg` en los cuatro bloques de tema; verificar con una herramienta de contraste que las 16 parejas (8 tonos × 2 temas) dan al menos 4,5:1.
- [x] 1.3 Actualizar `ImagenFavorito.tsx`: favicon de tamaño fijo y `object-contain` sobre `bg-surface-soft`, y monograma con `tonoDe` en las variantes `mosaico` y `fila`, sin cambiar la carga de la imagen privada ni el `onError`; verificar en el navegador con un favorito con imagen propia, uno con favicon y uno con dominio inexistente (monograma).

## 2. Mosaico y rejilla

- [x] 2.1 Rediseñar `MosaicoFavorito.tsx` según design.md (decisión 2): tarjeta `rounded-xl`, área de imagen `aspect-[4/3]`, título y dominio dentro del enlace, hover y foco con borde de marca y sombra, y elevación `motion-safe` solo con `soloLectura`. Mantener `abrir`, `registrarVisita` y los botones de Gestión; verificar en el navegador que abrir respeta la preferencia de pestaña y que el contador de visitas sube en «Frecuentes».
- [x] 2.2 Cambiar `ListaFavoritos` (modo carpetas) a la rejilla `auto-fill` con `--tile` fijado desde `leerTamano()`, y retirar `CLASES_TAMANO` del mosaico; verificar en el navegador los seis tamaños a 360 y 1280 px (bordes alineados, sin desplazamiento horizontal, más columnas con tamaños menores).
- [x] 2.3 Mejorar `FilaFavorito` (modo listas): hover `bg-surface-soft`, `rounded-lg` y miniatura de 28 px alineada; verificar en el navegador en modo «Listas» con disposición «Secciones» y «Barra».

## 3. Secciones, barra y carga

- [x] 3.1 Pasar `SeccionGrupo` y `SeccionFrecuentes` a `Tarjeta`, con el punto de color en lugar de `borderLeft` y el contador discreto, sin cambiar `aria-expanded`, la persiana ni el texto accesible de «abrir todos»; verificar en el navegador el plegado individual y el global, y un grupo con color y otro sin él.
- [x] 3.2 Añadir el punto de color a las pestañas de `BarraGrupos`, conservando `role="tab"`, el teclado y el subrayado activo con el color del grupo; verificar con las flechas del teclado y con el deslizamiento táctil en emulación móvil, incluido el rebote en el primer y el último grupo.
- [x] 3.3 Crear los fantasmas de mosaico y de fila (`aria-hidden`, `motion-safe:animate-pulse`) y usarlos en `ListaFavoritos` mientras `isPending`, con un `role="status"` `sr-only`, y en `Home.tsx` en lugar de «Cargando…» de grupos; verificar con la red limitada a «Slow 3G» en las DevTools, y emulando movimiento reducido (sin pulso).

## 4. Gestión y anchos

- [x] 4.1 Aplicar a `TarjetaGrupo` de `Gestion.tsx` la misma tarjeta, el punto de color y la rejilla de mosaicos, sin cambiar `useSortable`, `DragOverlay` ni los formularios; verificar en el navegador el arrastre de grupos y de favoritos con ratón y con emulación táctil, y la edición y el borrado de un favorito.
- [x] 4.2 Subir cabecera y `main` de `AppShell.tsx` a `max-w-5xl` y envolver `Feeds` en `max-w-3xl`; verificar a 1440 px que la portada y Gestión se ensanchan, que los feeds no, y que la marca sigue centrada en la cabecera.
- [x] 4.3 Actualizar `docs/arquitectura.md` (apartado «Interfaz») con la rejilla `--tile`, la paleta de monogramas y los esqueletos; verificar que los nombres coinciden con el código.

## 5. Verificación e integración

- [x] 5.1 Ejecutar `npm run verify` y `openspec validate feature-b6c5c321-rediseno-sobrio-del-speed-dial --type change --strict`; verificar que ambos terminan sin errores.
- [x] 5.2 Revisión manual completa: carpetas/listas × secciones/barra × claro/oscuro, a 360 y 1440 px, con teclado y con movimiento reducido; verificar que todo se abre, se pliega y se desliza como antes y que el foco es visible sobre cada mosaico.
- [x] 5.3 Revisar `git status` y `git diff --stat`: solo ficheros de `apps/web`, `docs/` y este change, sin cambios en `package.json` ni `package-lock.json`.

## Workflow follow-up

- Archivar el change commiteando todo (código + specs) en `dev` y comprobando con `git status` que no queda nada pendiente.
