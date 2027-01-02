# Design

## Context

Motivación en `proposal.md`. Estado actual que condiciona el enfoque:

- `SeccionGrupo.tsx` pinta los enlaces con `MosaicoFavorito` (carpetas) o `FilaFavorito` (listas); ambos son `<a>` con su propio `abrir`. `SeccionFrecuentes` comparte `ListaFavoritos`.
- En «Barra», `Home.tsx` gestiona el deslizamiento entre grupos con eventos táctiles sobre un panel con `will-change-transform` y `overflow-hidden`.
- `PUT /api/v1/bookmarks/:id` acepta `titulo`, `url` y `orden` por separado; `orden` es el índice final en el grupo y el servidor compacta.
- La caché de TanStack Query guarda la respuesta completa, `{ favoritos: Favorito[] }`; el array solo existe tras el `select`.
- `apps/web` no tiene ejecutor de tests.

## Goals / Non-Goals

**Goals:** un único mecanismo que decida entre abrir, deslizar, arrastrar y mostrar el menú; cero cambios en la API.

**Non-Goals:** reordenar con el teclado, y refactorizar `/gestion` para compartir su arrastre.

## Decisions

### 1. La pulsación larga la decide el sensor táctil de dnd-kit

`TouchSensor` con `delay: 400` y `tolerance: 8`, y `MouseSensor` con `distance: 6`. No se usa `PointerSensor`, como en Gestión, porque también captura el dedo y levantaría el enlace sin espera.

```
 dedo abajo --< 400 ms, suelta ------> click: abre
      |-------< 400 ms, mueve > 8 px -> scroll / cambio de grupo
      +-------- 400 ms -> levantado --+-- suelta con < 8 px -> menú
                                      +-- mueve ------------> reordena
```

Al terminar (`onDragEnd`), si el origen fue táctil y el desplazamiento es menor de 8 px se abre el menú; si no, se reordena. La tolerancia coincide con `UMBRAL_ARRASTRE_INICIO` de `Home.tsx`, así que ambos gestos no pueden activarse a la vez. Alternativa descartada: un temporizador propio para el menú junto al de dnd-kit, porque serían dos relojes compitiendo por el mismo gesto.

### 2. Un `DndContext` por grupo

Cada `SeccionGrupo` tiene el suyo, de modo que no hay destinos fuera del grupo. La estrategia es `rectSortingStrategy` en mosaicos y `verticalListSortingStrategy` en filas. `SeccionFrecuentes` no monta contexto de arrastre: detecta la pulsación larga con un hook pequeño con los mismos umbrales, solo para abrir su menú.

El `DragOverlay` va en un portal a `document.body`: el panel de «Barra» tiene `transform`, que descolocaría un elemento `position: fixed`, y las persianas lo recortarían.

De `useSortable` se usan `listeners`, `setNodeRef`, `transform` y `transition`, pero no `attributes`, que pondrían `role="button"` alrededor de un enlace.

### 3. Neutralizar el comportamiento nativo del enlace

- Los enlaces llevan `draggable={false}`, `-webkit-touch-callout: none` y `user-select: none`.
- No se usa `touch-none`, que impediría desplazar la página empezando sobre un enlace.
- `contextmenu` siempre hace `preventDefault`. Solo abre el menú si no hay un toque en curso, para no duplicar la pulsación larga en Android.
- Tras un arrastre o una pulsación larga se cancela el siguiente `click` con un listener en `window`, fase de captura, que hace `preventDefault` y `stopPropagation` y caduca a los 300 ms. Tiene que ser en `window`: dnd-kit detiene la propagación en `document`, React no llegaría a ver el evento y el navegador seguiría el `href`.

### 4. El deslizamiento cede ante el arrastre

`SeccionGrupo` avisa a `Home` al levantar un enlace. `Home` anula entonces `toque.current` y `arrastrandoH.current`, con lo que `toqueMueve` y `toqueFin` ignoran el resto del gesto sin más condiciones.

### 5. Reordenado optimista

`useReordenarFavorito` reescribe `["favoritos", groupId]` respetando la forma `{ favoritos }` y envía `{ orden: indiceDestino }`. Los reordenados seguidos de un grupo comparten `mutationKey` y `scope` (se envían en orden, porque cada índice depende del anterior). Mientras queden pendientes, la lectura del grupo ordena la respuesta del servidor con el orden deseado, de modo que ninguna relectura (remontaje, borrado, foco de la ventana) devuelve el anterior y los demás cambios sí llegan; no se cancelan consultas. Solo el último en terminar invalida y, si alguno falló, recupera el orden confirmado reordenando los datos vigentes. El aviso de error se publica en un almacén global, porque la sección puede haberse desmontado. El cálculo del nuevo orden es una función pura en `lib/`.

Editar y borrar pasan a invalidar también `["frecuentes"]`, que hoy no se refresca.

### 6. Menú y diálogo propios

- `MenuFavorito`: portal con `position: fixed`, ajustado al viewport, `role="menu"`, flechas, `Escape` y cierre al pulsar un fondo transparente a pantalla completa, para que el click de fuera nunca llegue al enlace de debajo. `usePopover` no encaja porque se ancla a un botón.
- `DialogoFavorito`: `<dialog>` nativo con `showModal()`, que ya aporta foco atrapado y `Escape`. Un solo componente con el campo `titulo` o `url`.
- La confirmación de borrado usa `window.confirm`, igual que Gestión.
- El error al eliminar va al mismo almacén global que el del reordenado, con un aviso por origen para que ninguno borre al otro. La portada lo publica mediante un callback opcional de `useBorrarFavorito`, que sobrevive al desmontaje; Gestión no lo pasa y conserva su aviso propio.
- Los avisos, las tandas y las mutaciones sin enviar pertenecen a la sesión que los creó: `lib/sesion.ts` observa el cambio de usuario y los descarta, sin modificar el flujo de autenticación. Una operación en vuelo no publica errores ni se reintenta si el usuario ya es otro.
- `normalizarUrlEnlace` sale de `Home.tsx` a `lib/enlaces.ts` (el diálogo admite además hosts sin punto escritos con esquema, como `http://nas`, igual que Gestión), y la apertura con registro de visita se unifica ahí para mosaico, fila y menú.

### 7. Verificación en navegador

`apps/web` no tiene tests y añadir un ejecutor supondría dependencias nuevas, así que cada escenario se comprueba en el navegador, como en los changes anteriores de la portada. Los tests de la API ya cubren `orden`, `titulo`, `url` y el borrado.

## Risks / Trade-offs

- [La emulación táctil no reproduce el menú nativo ni el callout de iOS] → Prueba en un móvil real antes de cerrar el change.
- [Sin tests automáticos de los gestos, una regresión pasaría inadvertida] → Lógica de orden y URL en funciones puras, listas para probarse si se añade un ejecutor.
- [El usuario pierde el menú nativo del navegador sobre los enlaces] → El menú propio cubre abrir en otra pestaña; `Ctrl`+clic y el clic central no cambian respecto a hoy.
- [Al cambiar el enlace, la imagen propia puede ser la del sitio anterior] → Se conserva a propósito; se cambia en `/gestion`.
- [Recargar, salir de la aplicación o cerrar la sesión con un reordenado en cola, ya que por el `scope` se envían de uno en uno, lo pierde sin avisar] → Se acepta.
