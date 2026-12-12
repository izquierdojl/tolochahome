# Design

## Context

La motivación está en proposal.md y el comportamiento en `specs/apariencia/spec.md`.

Estado actual relevante:

- `apps/web/src/index.css` define la paleta pine/ocre en `@theme` y los tokens `--surface`, `--surface-raised`, `--foreground`, `--muted`, `--soft`, `--line` y `--brand`, repetidos en cuatro bloques: oscuro por defecto, `data-theme="light"` y dos `@media` para `data-theme="auto"`. No hay capa base, ni keyframes, ni regla global de movimiento reducido; solo `.deslizamiento-grupo`.
- `tolocharadio/apps/web/src/index.css` es la referencia: `:focus-visible`, `::selection`, scrollbar fina, `--line-strong`, `--danger`, `--danger-text`, `--surface-soft`, keyframes `fade-slide-down`/`dialog-pop` y una regla `prefers-reduced-motion` global.
- La cadena `flex min-h-[44px] min-w-[44px] items-center justify-center rounded text-…` se repite en decenas de sitios. Los errores usan `text-ochre-600`.
- `AppShell.tsx` repite tres veces el mismo `useEffect` (Escape + clic fuera + devolver foco) para menú, tiempo y cita.
- El frontend no tiene tests. `npm run verify` cubre typecheck, lint y build de la web y los tests de la API.
- Estilo acordado con el usuario: **sobrio con acentos de marca**. Mucho aire, sombras mínimas y ocre solo para lo activo o principal.

## Goals / Non-Goals

**Goals:**

- Dejar los tokens y las primitivas listos para que el rediseño del speed dial (change `feature-b6c5c321`) no repita clases.
- Que el cambio visible se limite a foco, hover, color de error, tipografía, paneles animados e iconos en lugar de glifos.
- Cero dependencias nuevas.

**Non-Goals:**

- Rediseñar mosaicos, secciones, buscador, cabecera fija o pantallas secundarias (otros changes).
- Sustituir `window.confirm` o añadir avisos tipo toast.
- Añadir un runner de tests al frontend.

## Decisions

### 1. Tokens en un único bloque por tema

Los valores claros se repiten hoy en `data-theme="light"` y en `@media (prefers-color-scheme: light) [data-theme="auto"]`. Se mantiene esa estructura, porque es la que permite `auto` sin JavaScript, pero se añaden los tokens nuevos a los cuatro bloques a la vez:

| Token | Oscuro | Claro |
|---|---|---|
| `--line-strong` | pine-700 | `#c3d3c8` |
| `--surface-soft` | pine-850 | `#e4ece6` |
| `--danger` / `--danger-text` | `#be123c` / `#fb7185` | `#be123c` / `#be123c` |
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / .35)` | `0 1px 2px rgb(18 52 36 / .08)` |
| `--shadow-md` | `0 6px 16px -6px rgb(0 0 0 / .5)` | `0 6px 16px -6px rgb(18 52 36 / .18)` |

Se exponen en `@theme` como `--color-line-strong`, `--color-surface-soft`, `--color-danger`, `--color-danger-text` y `--shadow-*`, para usarlos como utilidades de Tailwind (`border-line-strong`, `text-danger-text`, `shadow-sm`). Los valores exactos se ajustan al implementar comprobando el contraste: `--danger-text` debe dar al menos 4,5:1 sobre `--surface` y `--surface-raised`.

Alternativa descartada: reescribir el tema con `light-dark()`. Simplificaría los bloques, pero cambia cómo se resuelve `auto` y no aporta nada visible.

### 2. Fuente del sistema en lugar de alojar Inter

`--font-sans: system-ui, -apple-system, "Segoe UI", Roboto, ui-sans-serif, sans-serif`, igual que `tolocharadio`. Alojar Inter supondría un woff2 de unos 100 KB en `public/`, una licencia que mantener y un parpadeo de fuente (FOUT) en cada carga en frío. Para una página de inicio, que se abre decenas de veces al día, prima la carga instantánea.

### 3. Primitivas como componentes mínimos, no `@apply` ni librerías

`apps/web/src/components/ui/` con componentes de menos de 40 líneas que aceptan `className` adicional y propagan las props nativas (`...rest`):

- `BotonIcono`: 44×44, `rounded-lg`, `text-muted hover:text-foreground hover:bg-surface-soft`, `disabled:opacity-50`, `aria-label` obligatorio por tipo y `title` igual a la etiqueta si no se da. Variante `tono="marca"` para acciones principales, como guardar o añadir.
- `Boton`: variantes `primario` (fondo de marca), `secundario` (borde `line`, hover `surface-soft`) y `peligro`; altura mínima de 44.
- `Tarjeta`: `rounded-xl border border-line bg-surface-raised/60 shadow-sm` como contenedor de sección.
- `Campo`: input y select con altura de 44, `rounded-lg`, borde `line` y foco con `border-brand`.
- `Alerta`: `role="alert"` (o `status`) con `text-danger-text`, o neutra.

Para `NavLink` no se crea primitiva: se reutiliza una función de clases (`claseIcono(activo)`), como hoy hace `claseEnlace`.

Alternativas descartadas: `@apply` en CSS, porque oculta las clases y Tailwind 4 lo desaconseja para componentes; y una librería de UI (Radix, shadcn), porque añade dependencias y estilos ajenos al pine/ocre.

### 4. `usePopover`

`usePopover()` devuelve `{ abierto, abrir, cerrar, alternar, refBoton, refPanel }` y registra Escape y el clic fuera solo mientras está abierto; `cerrar(true)` devuelve el foco al botón. AppShell lo usa tres veces y conserva la exclusión mutua entre tiempo y cita (abrir uno cierra el otro). Los ids, `aria-controls` y `aria-expanded` no cambian.

### 5. Animación por clase CSS al montar

Los paneles ya se montan y desmontan de forma condicional. Basta con añadir la clase `.aparecer` (`fade-slide-down` 150 ms, `transform-origin: top`) al contenedor. No hay animación de salida, para no tener que retrasar el desmontaje. La regla global `@media (prefers-reduced-motion: reduce)` anula `animation` y pone `transition-duration: 0.01ms` en `*`. Así se cubren también `.deslizamiento-grupo`, cuya regla actual se puede quedar, y `animate-pulse`.

### 6. `theme-color` con dos metas y ajuste en `aplicarTema`

`index.html` declara dos `<meta name="theme-color">` con `media="(prefers-color-scheme: dark|light)"`, lo que cubre `auto` sin JavaScript. Cuando el tema se fija a mano, `aplicarTema`/`temaInicial` reescriben el `content` de ambas metas con el color del tema elegido. Al volver a `auto` restauran los valores por media.

## Risks / Trade-offs

- [Migración masiva de clases sin tests del frontend] → Migración mecánica por fichero, sin tocar handlers ni ARIA. Se revisa con `git diff` que solo cambian `className`/elementos, y se prueba a mano en el navegador: teclado, 360 px, claro y oscuro.
- [La regla global de movimiento reducido afecta al deslizamiento entre grupos y a la persiana] → Ya se desactivan con movimiento reducido. Se comprueba que el cambio de grupo y el plegado siguen funcionando, aunque sin animación.
- [`hover:` en táctil deja el fondo "pegado" tras tocar] → Tailwind 4 aplica `hover:` solo con `@media (hover: hover)`, así que no pasa en móvil.
- [Cambiar la fuente altera anchos y puede desbordar la cabecera a 320 px] → Se verifica la cabecera a 320 y 360 px (ver tarea 4.2).
