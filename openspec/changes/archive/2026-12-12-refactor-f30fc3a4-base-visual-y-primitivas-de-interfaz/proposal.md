# Proposal

## Why

La interfaz de TolochaHome funciona bien, pero se ve plana y poco pulida. No hay foco visible para el teclado (cero estilos `:focus-visible`). Solo hay dos estados `hover:` en toda la web. La fuente declarada (`Inter`) no se carga, así que cada sistema operativo muestra una distinta. Los errores usan el mismo ocre que la marca y en oscuro no llegan al contraste AA. Además, `tolocharadio`, la referencia de look & feel, ya resolvió todo esto y TolochaHome se ha quedado atrás. Ninguna mejora estética posterior es viable mientras las mismas cadenas de clases se repitan más de 40 veces: esta base va primero.

## What Changes

- Ampliar los tokens de tema en `index.css` (claro y oscuro): `--line-strong`, `--surface-soft`, `--danger`/`--danger-text`, sombras suaves (`--shadow-sm`, `--shadow-md`) y radios, alineados con `tolocharadio`.
- Estilos base: anillo `:focus-visible` con el color de marca, color de selección de texto y scrollbar fina con los colores del tema.
- Tipografía: sustituir el `Inter` no cargado por la pila de fuentes del sistema (`system-ui`…), sin descargas ni dependencias.
- Errores y avisos de error con el color semántico `danger` en lugar de `ochre-600`, con contraste AA en ambos temas.
- `theme-color` del navegador coherente con el tema: claro u oscuro según el sistema en `auto` y el elegido cuando se fija a mano.
- Animaciones breves de aparición (150–180 ms) para los paneles emergentes de la cabecera (tiempo, cita, menú), con una regla global que las anula, y también las transiciones, si se prefiere movimiento reducido.
- Primitivas de interfaz propias y pequeñas, sin dependencias: botón de icono, botón (primario/secundario/peligro), tarjeta y campo de formulario, con hover, foco, estado deshabilitado y objetivo táctil de 44 px incluidos.
- Hook `usePopover` que unifica la lógica repetida tres veces en la cabecera (Escape, clic fuera, devolver el foco).
- Sustituir los glifos de texto (`▾`, `⠿`, `⟳`, `✓`) por iconos SVG del conjunto propio.
- Migrar a las primitivas los botones de icono y las alertas de error existentes, sin cambiar textos, rutas, etiquetas ARIA ni comportamiento.

## Capabilities

### New Capabilities

- `apariencia`: base visual común a toda la web: foco visible, tipografía, colores semánticos accesibles, color de la barra del navegador según el tema y animaciones que respetan el movimiento reducido.

### Modified Capabilities

<!-- Ninguna: las pantallas mantienen sus requisitos; solo cambia la capa visual común. -->

## Impact

- `apps/web/src/index.css`: tokens, capa base, keyframes y regla de movimiento reducido.
- `apps/web/index.html` y `apps/web/src/lib/tema.ts`: `theme-color` por tema.
- `apps/web/src/components/ui/` (nuevo): primitivas `BotonIcono`, `Boton`, `Tarjeta`, `Campo` y `Alerta`.
- `apps/web/src/hooks/usePopover.ts` (nuevo) y `apps/web/src/components/AppShell.tsx`.
- `apps/web/src/components/Iconos.tsx`: iconos `IconoChevron`, `IconoArrastrar`, `IconoRecargar` e `IconoCheck`.
- Las páginas y componentes que hoy repiten clases de botón de icono o pintan errores en `ochre-600` (Home, SeccionGrupo, Gestion, Config, Login, Registro, Feeds, SeccionFeed, Gestion*).
- `docs/arquitectura.md`: apartado breve sobre tokens y primitivas de interfaz.
- Sin cambios en la API, sin dependencias nuevas y sin cambios de datos ni de rutas.
