# Proposal

## Why

Ordenar un enlace, corregir su nombre o borrarlo obliga hoy a salir de la portada e ir a `/gestion`. En el móvil, donde más se usa la portada, ese rodeo hace pesado mantener los enlaces organizados.

## What Changes

- **Reordenar en la portada**: los enlaces de un grupo se arrastran con el dedo (tras mantener pulsado) o con el ratón, tanto en mosaicos («Carpetas») como en filas («Listas»), y en las disposiciones «Secciones» y «Barra». El arrastre ordena solo dentro del grupo.
- **Menú de acciones**: mantener pulsado un enlace y soltar sin moverlo abre un menú con «Abrir en esta pestaña», «Abrir en otra pestaña», «Cambiar nombre», «Cambiar enlace» y «Eliminar». En PC se abre con el clic derecho o con el teclado.
- **Frecuentes**: no se reordena, y su menú ofrece solo las dos opciones de abrir.
- **Convivencia de gestos**: el toque corto, el desplazamiento vertical y el deslizamiento entre grupos funcionan como hasta ahora.
- La portada sigue sin controles de edición visibles: las acciones nuevas aparecen solo a petición.

Fuera de alcance: mover enlaces entre grupos arrastrando, reordenar grupos en la portada, y cualquier cambio en `/config` o `/gestion`.

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `bookmarks`: se añaden el reordenado de favoritos en la portada, el menú de acciones, la edición y el borrado desde ese menú.
- `navegacion`: «Speed dial como portada limpia» pasa a admitir acciones bajo demanda sobre los enlaces, y se añade la convivencia de los gestos.

## Impact

- `apps/web/src/components/SeccionGrupo.tsx` y `MosaicoFavorito.tsx`: enlaces arrastrables y apertura del menú.
- `apps/web/src/components/`: componentes nuevos para el menú y el diálogo de edición.
- `apps/web/src/hooks/useBookmarks.ts`: reordenado optimista y refresco de «Frecuentes».
- `apps/web/src/pages/Home.tsx`: el deslizamiento entre grupos cede ante el arrastre; la normalización de URL pasa a `apps/web/src/lib/`.
- `docs/arquitectura.md`: apartado de interfaz.
- Sin cambios en la API ni en la base de datos, y sin dependencias nuevas (`@dnd-kit` ya está instalado).
