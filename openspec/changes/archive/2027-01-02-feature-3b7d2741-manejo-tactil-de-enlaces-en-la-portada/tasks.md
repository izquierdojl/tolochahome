# Tasks

## 1. Base compartida

- [x] 1.1 Mover `normalizarUrlEnlace` de `Home.tsx` a `apps/web/src/lib/enlaces.ts` y unificar ahí la apertura con registro de visita que hoy duplican `MosaicoFavorito` y `FilaFavorito`; verificar con `npm run verify:fast` y en el navegador que el alta rápida y la apertura en ambas preferencias funcionan igual.
- [x] 1.2 Añadir a `useBookmarks.ts` `useReordenarFavorito` (design, decisión 5) con el cálculo del orden como función pura en `lib/`, e invalidar `["frecuentes"]` al editar y borrar; verificar con `npm run typecheck` y, desde Gestión, que un cambio de título se refleja en «Frecuentes» sin recargar.

## 2. Menú de acciones

- [x] 2.1 Crear `MenuFavorito.tsx` (design, decisión 6) y abrirlo con `contextmenu` en mosaicos y filas de los grupos, con las dos opciones de abrir operativas; verificar en el navegador clic derecho, `Shift+F10`, flechas, `Escape`, clic fuera y que no se sale de la pantalla a 360 px.
- [x] 2.2 Crear `DialogoFavorito.tsx` y conectar «Cambiar nombre» y «Cambiar enlace»; verificar en el navegador guardar, cancelar, título vacío, URL no válida, `ejemplo.com` sin esquema y que la imagen propia se conserva.
- [x] 2.3 Conectar «Eliminar» con confirmación y aviso de error; verificar en el navegador que al confirmar se actualizan el grupo, su contador y «Frecuentes», que al rechazar no cambia nada, y el aviso con la API parada.
- [x] 2.4 Abrir en «Frecuentes» el menú reducido a las dos opciones de abrir, con clic derecho y pulsación larga; verificar en el navegador con emulación táctil que no ofrece editar ni eliminar y que los enlaces no se arrastran.

## 3. Arrastre y gestos

- [x] 3.1 Hacer arrastrables los mosaicos y las filas de `SeccionGrupo` con un `DndContext` por grupo, sensores de ratón y táctil, y `DragOverlay` en portal (design, decisiones 1 y 2); verificar en el navegador el reordenado con ratón y con emulación táctil en carpetas y listas, que persiste al recargar, que no sale del grupo y que con la API parada recupera el orden y avisa.
- [x] 3.2 Abrir el menú al soltar una pulsación larga sin movimiento y neutralizar el click, el arrastre y el menú nativos del enlace (design, decisión 3); verificar con emulación táctil que no se abre el enlace al soltar, que el siguiente toque sí lo abre y que la página se desplaza empezando sobre un enlace.
- [x] 3.3 Hacer que el deslizamiento entre grupos de `Home.tsx` ceda al levantar un enlace (design, decisión 4); verificar en disposición «Barra», con emulación táctil, que el arrastre horizontal no cambia de grupo y que el deslizamiento inmediato sí, incluido el rebote en los extremos.
- [x] 3.4 Actualizar el apartado de interfaz de `docs/arquitectura.md` con los gestos, el menú y el reordenado optimista; verificar que los nombres coinciden con el código.

## 4. Integración

- [x] 4.1 Recorrer todos los escenarios de las specs del change en carpetas/listas × secciones/barra, a 360 y 1440 px y en claro/oscuro; verificar que se cumplen y que `/gestion` y `/config` no cambian.
- [x] 4.2 Probar en un móvil real (Android o iOS) pulsación larga, arrastre, desplazamiento y cambio de grupo; verificar que no aparece el menú nativo del navegador. Hecha por el usuario el 2027-01-02 en el emulador de Android (`Medium_Phone_API_37.0`, Chrome), que él dio por válido en lugar de un móvil físico; iOS no se ha probado.
- [x] 4.3 Ejecutar `npm run verify` y `openspec validate feature-3b7d2741-manejo-tactil-de-enlaces-en-la-portada --type change --strict`; verificar que terminan sin errores y que `package.json` y `package-lock.json` no han cambiado.

## Workflow follow-up

- Archivar el change commiteando todo (código + specs) en `dev` y comprobando con `git status` que no queda nada pendiente.
