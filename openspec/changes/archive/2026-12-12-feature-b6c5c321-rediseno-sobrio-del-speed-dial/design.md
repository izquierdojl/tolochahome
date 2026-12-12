# Design

## Context

La motivación está en proposal.md y el comportamiento en `specs/bookmarks/spec.md` y `specs/navegacion/spec.md`. Este change parte de lo que deja `refactor-f30fc3a4`: los tokens `--surface-soft`, `--line-strong` y `--shadow-*`, las primitivas `Tarjeta` y `BotonIcono`, el anillo de foco y la regla global de movimiento reducido.

Estado actual relevante:

- `MosaicoFavorito.tsx` fija el ancho de la caja y el alto de la imagen por nivel (`CLASES_TAMANO`, de `w-16/h-12` a `w-36/h-28`) y se usa en la portada (`soloLectura`) y en Gestión, donde lleva botones de editar y borrar y va envuelto en `MosaicoArrastrable` (dnd-kit aplica `transform` al envoltorio).
- `ImagenFavorito.tsx` elige entre imagen propia (object URL con Bearer), `https://<dominio>/favicon.ico` y la inicial; tiene variantes `mosaico` y `fila`.
- `SeccionGrupo.tsx` contiene `SeccionGrupo`, `SeccionFrecuentes`, `ListaFavoritos` (`flex flex-wrap gap-3`) y `FilaFavorito`. El color del grupo es `borderLeftWidth: 4`.
- `Home.tsx` mueve el panel del grupo activo escribiendo `style.transform` en el DOM (`panel` ref) para el deslizamiento: **no se toca**.
- `AppShell.tsx` limita cabecera y `main` a `max-w-3xl`; las páginas estrechas ya ponen su propio `max-w-sm`.

## Goals / Non-Goals

**Goals:**

- Cambiar solo marcado y estilos de los componentes de presentación, dejando intactos handlers, hooks, claves de `localStorage` y estructura ARIA.
- Mantener los seis tamaños y los dos modos (carpetas/listas) y las dos disposiciones (secciones/barra).

**Non-Goals:**

- Cambiar el origen del favicon (sigue siendo `/favicon.ico` del sitio) o cachearlo en la API.
- Buscador, cabecera fija, pantallas secundarias, diálogos y avisos (otros changes).
- Feeds más allá de limitar su ancho.

## Decisions

### 1. Rejilla CSS con `--tile` en lugar de anchos fijos

`ListaFavoritos` en modo carpetas pasa a `grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(var(--tile),1fr))]`. El nivel de tamaño fija `--tile` en el contenedor: xxs 4rem, xs 5rem, s 6rem, m 7rem, l 8rem, xl 9rem, los mismos anchos que hoy. La altura de la imagen pasa a ser proporcional (`aspect-[4/3]`) para que el mosaico escale con la columna.

Hoy `leerTamano()` se lee dentro de cada mosaico. Pasa a leerse una vez en `ListaFavoritos`, que fija `--tile` en el estilo del contenedor, y el mosaico deja de usar `CLASES_TAMANO`. `TAMANOS_ENLACE`, `leerTamano` y `guardarTamano` se conservan, porque Config los usa.

Con `1fr` cada mosaico puede crecer hasta casi el doble de `--tile` en la última columna "libre". Es lo que alinea los bordes y es el comportamiento estándar de las rejillas de speed dial.

Alternativa descartada: `justify-content: space-between` con flex. Deja huecos enormes en la última fila.

En Gestión se aplica la misma rejilla dentro de `SortableContext`. `rectSortingStrategy` de dnd-kit funciona con elementos en rejilla porque mide rectángulos reales.

### 2. Anatomía del mosaico

```
+----------------------+   <a> rounded-xl border-line bg-surface-raised
| +------------------+ |       hover/focus-visible: border-brand shadow-md
| |  imagen a sangre | |       -translate-y-0.5 (solo en soloLectura)
| |  o favicon sobre | |   area de imagen: aspect-[4/3], bg-surface-soft
| |  fondo tintado   | |
| +------------------+ |
|  Titulo (foreground) |   text-xs font-medium truncate
|  dominio (muted)     |   text-[11px] truncate
+----------------------+
```

- Título y dominio pasan **dentro** del enlace, así que toda la tarjeta es activable y el foco rodea la tarjeta completa. Los botones de editar y borrar de Gestión quedan fuera del `<a>` (como hoy: `abrir` ignora los clics que vienen de un `button`).
- Favicon: `h-8 w-8` (`h-6 w-6` en xxs/xs), `object-contain`, sobre `bg-surface-soft`. No se amplía por encima de su resolución para no pixelarlo.
- La elevación se aplica con `motion-safe:hover:-translate-y-0.5` solo cuando `soloLectura`. En Gestión el envoltorio sortable ya usa `transform`, y anidar otro en hover hace que el arrastre "salte". Ahí basta con borde y sombra.

### 3. Monograma con paleta cerrada y hash estable

`lib/monograma.ts` exporta `tonoDe(dominio): number` (0–7), un hash FNV-1a de 32 bits sobre el dominio en minúsculas y sin `www.`, módulo 8. Es puro y determinista, así que da lo mismo en cualquier navegador.

`index.css` define `--mono-0 … --mono-7` (fondo) y `--mono-fg` por tema: tonos apagados de pino, musgo, ocre, arcilla, pizarra, ciruela, verde azulado y arena. En oscuro son fondos de luminosidad media-baja con texto claro; en claro, fondos pastel con texto `pine-900`. Cada pareja se comprueba a al menos 4,5:1 al implementar.

Alternativa descartada: color HSL libre a partir del hash. Produce tonos chillones que rompen la sobriedad y obligan a calcular el contraste en tiempo de ejecución.

Se usa el dominio y no el título porque el tono identifica el sitio, igual que haría su favicon.

### 4. Tarjetas de sección y punto de color

`SeccionGrupo`/`SeccionFrecuentes` usan `Tarjeta` (`rounded-xl border-line bg-surface-raised/60 shadow-sm p-4`). El `borderLeft` desaparece y en su lugar va `<span class="h-2.5 w-2.5 rounded-full" style={{background: color}} aria-hidden>` antes del nombre. El contador se pinta como `text-xs text-muted tabular-nums` dentro del botón «abrir todos», cuyo texto accesible no cambia.

En `BarraGrupos` la pestaña activa mantiene `border-b-2` con el color del grupo (o la marca), que es el acento que exige la spec actual, y se añade el mismo punto de color a todas las pestañas.

En Gestión, `TarjetaGrupo` adopta la misma tarjeta y el mismo punto. Durante el arrastre (`isDragging`) se mantiene la `opacity-30` actual.

### 5. Esqueletos

El componente `MosaicoFantasma`/`FilaFantasma` es `aria-hidden`, `bg-surface-soft` y `motion-safe:animate-pulse`. `ListaFavoritos` los pinta mientras `favoritos.isPending`, con `min(grupo.favoritos, 8)` unidades, o 4 en «Frecuentes». Así la altura apenas cambia al llegar los datos. Un único `<p class="sr-only" role="status">Cargando…</p>` por sección anuncia la carga.

En `Home.tsx`, el `<p>Cargando…</p>` de grupos se sustituye por dos tarjetas de sección fantasma con el mismo patrón. No cambia ninguna condición lógica, solo lo que se pinta.

### 6. Anchos

`AppShell` sube cabecera y `main` a `max-w-5xl`. `Feeds` se envuelve en `mx-auto max-w-3xl`. `Config`, `Perfil`, `Login`, `Registro`, `AcercaDe` y `NotFound` ya tienen `max-w-sm` o están centradas, así que no cambian. El buscador conserva `max-w-xl`. La marca centrada de la cabecera (`md:absolute md:left-1/2`) sigue centrada con el nuevo ancho.

## Risks / Trade-offs

- [El deslizamiento entre grupos depende del alto y ancho del panel] → No se toca `Home.tsx` salvo la carga y el estado vacío. Se prueba el deslizamiento táctil y el rebote en los extremos en emulación móvil.
- [dnd-kit y el `transform` de hover en Gestión] → La elevación se desactiva fuera de `soloLectura` (decisión 2). Se prueba el arrastre de favoritos y de grupos con ratón y táctil.
- [Con `1fr`, en pantallas anchas con pocos favoritos los mosaicos crecen] → `auto-fill` deja columnas vacías en lugar de estirar los mosaicos existentes, así que el crecimiento se limita a menos de una columna.
- [Paleta de monogramas con contraste insuficiente en algún tema] → La tarea 1.2 exige comprobar las 16 parejas antes de seguir.
- [Sin tests del frontend] → El hash del monograma se mantiene puro y trivial. La comprobación visual se describe en cada tarea, y la verificación final recorre los seis tamaños, los dos modos y las dos disposiciones.
