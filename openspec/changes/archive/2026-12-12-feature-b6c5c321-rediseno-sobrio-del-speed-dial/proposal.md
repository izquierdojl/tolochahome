# Proposal

## Why

El speed dial es lo que el usuario ve decenas de veces al día, y hoy es lo menos cuidado de la app:
- Los mosaicos son cajas planas de 4 px de radio, sin estado al pasar el ratón.
- El favicon de 32 px flota en una caja de unos 80 px y la deja casi vacía.
- La letra de respaldo es un carácter ocre suelto.
- `flex-wrap` con anchos fijos deja el borde derecho irregular.
- En escritorio todo se encierra en 768 px.
- Las cargas se anuncian con un «Cargando…» de texto.

Con la base visual del change `refactor-f30fc3a4` (tokens, primitivas y foco), ya se puede dar a la portada un aspecto sobrio, ordenado y profesional sin tocar su lógica.

## What Changes

- **Rejilla alineada**: los mosaicos de cada sección se colocan en una rejilla de columnas iguales que llena el ancho. Los seis tamaños de «Tamaño de enlaces» se mantienen y pasan a fijar el ancho mínimo de columna.
- **Mosaico rediseñado**: tarjeta `rounded-xl` con fondo elevado y la imagen propia a sangre. El favicon va centrado sobre un fondo tintado suave, con un tamaño proporcional al del mosaico. Título en el color del texto y dominio atenuado.
- **Monograma de respaldo**: si no hay imagen ni favicon, se muestra la inicial sobre un fondo de tono estable derivado del dominio, elegido de una paleta sobria acorde a pine/ocre y con contraste AA.
- **Interacción**: al pasar el ratón o con el foco de teclado, el mosaico se eleva ligeramente, gana sombra y su borde toma el color de marca. Sin elevación con movimiento reducido ni en Gestión, para no interferir con el arrastre.
- **Secciones como tarjetas**: cada grupo, y también «Frecuentes», se muestra como tarjeta con fondo elevado sutil y radio amplio. El color del grupo pasa de borde izquierdo grueso a un punto de color junto al nombre, y el contador va en una pastilla discreta.
- **Filas (modo listas)**: fondo sutil al pasar el ratón y mejor alineación de imagen, título y dominio.
- **Barra de grupos**: pestañas con punto de color del grupo y subrayado activo más limpio. Se mantienen la accesibilidad de pestañas, el deslizamiento y el acento de color.
- **Esqueletos de carga**: mientras cargan los grupos o los favoritos de una sección, se muestran mosaicos o filas fantasma con pulso suave (estáticos con movimiento reducido) en lugar del texto «Cargando…».
- **Ancho de escritorio**: el contenido de la portada y de Gestión aprovecha hasta unos 1024 px. Los feeds mantienen un ancho de lectura, y Config, Perfil y Login siguen estrechos.
- Gestión adopta las mismas tarjetas de grupo y el mismo mosaico, con sus controles de edición, sin cambiar el arrastre ni los formularios.

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `bookmarks`: el requisito «Speed dial con previsualización en la web» precisa el respaldo, que pasa a ser un monograma de tono estable por dominio, y se añade «Respuesta visual del mosaico» al puntero y al foco.
- `navegacion`: nuevos requisitos de rejilla alineada de mosaicos, esqueletos de carga y ancho de la portada en escritorio.

## Impact

- `apps/web/src/components/MosaicoFavorito.tsx`, `ImagenFavorito.tsx` y `SeccionGrupo.tsx`: rejilla, mosaico, monograma, tarjetas, filas y esqueletos.
- `apps/web/src/lib/monograma.ts` (nuevo): tono estable por dominio.
- `apps/web/src/index.css`: paleta de monogramas (claro y oscuro) y variable `--tile` por tamaño.
- `apps/web/src/components/BarraGrupos.tsx`, `apps/web/src/pages/Home.tsx` (solo marcado de carga y vacío) y `apps/web/src/pages/Gestion.tsx` (tarjeta de grupo y marcado del mosaico).
- `apps/web/src/components/AppShell.tsx` y `apps/web/src/pages/Feeds.tsx`: ancho máximo.
- Sin cambios en la API, sin dependencias nuevas y sin tocar la lógica de gestos, arrastre, apertura ni registro de visitas.
- Depende de `refactor-f30fc3a4-base-visual-y-primitivas-de-interfaz`, que debe aplicarse antes.
