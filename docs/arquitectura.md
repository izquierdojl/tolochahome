# Arquitectura

> [← Volver al README](../README.md)

## Vista general

Monorepo npm con workspaces:

```
apps/
├── api/    API REST Express 5 (TypeScript, zod, drizzle-orm + better-sqlite3, jose, bcryptjs)
└── web/    Interfaz React (Vite, Tailwind 4, React Router, TanStack Query, Zustand)
```

La API sirve también el frontend compilado (`STATIC_DIR`) con fallback SPA.
En desarrollo, Vite hace proxy de `/api` a la API.

## Componentes clave (previsto)

- **Almacenamiento**: SQLite vía Drizzle (`users`, `refresh_tokens`,
  `password_reset_tokens`, `groups`, `bookmarks`, `search_engines`,
  `weather_locations`, `feeds`, `feed_settings`).
- **Sesiones**: access token JWT (15 min) en memoria + cookie httpOnly
  `tolocha-refresh` rotatoria. `REGISTRATION_ENABLED=false` cierra el alta.
- **Aislamiento entre sesiones** (web, `lib/sesion.ts`): al salir, caducar o
  cambiar de usuario, `aislarSesiones` descarta las consultas privadas (todas
  salvo `salud`, `cita` y `sesion`) y las mutaciones en espera, y `AppShell` se
  remonta. `conSesion`, el único reintento tras un `401`, no repite una petición
  si la sesión ya es otra. Los hooks con datos del usuario deben usarlo.
- **Startpage**: grupos + speed dial de favoritos con previsualización
  (favicon / og:image o inicial), contador de visitas, búsqueda directa
  (Google, Wikipedia, DuckDuckGo + personalizados), lector rápido de feeds
  RSS/Atom y tema `auto|light|dark`.
- **Feeds RSS/Atom**: descarga y parseo en la API (`lib/feeds.ts`), con
  autodescubrimiento desde la URL del sitio, caché de hasta 30 entradas por
  feed en SQLite y refresco perezoso al abrir `/feeds`; usa
  `fast-xml-parser` y guarda SSRF en las descargas.
- **Cita del día**: la API (`lib/cita.ts`) lee la plantilla diaria
  `Plantilla:MMDD` de es.wikiquote (CC BY-SA 4.0) por la API de MediaWiki, con
  `User-Agent: TolochaHome/cita`, y la guarda en memoria hasta que cambia el día
  (zona horaria del servidor). Como mucho una petición al día; si Wikimedia
  falla se sirve la última cita y no se reintenta hasta pasados 10 min. El
  navegador nunca habla con Wikimedia. No usa tablas de SQLite.
- **Import/export**: Netscape HTML (intercambio con navegadores) + JSON propio.

## Interfaz

Estilo sobrio con acentos de marca (paleta pine/ocre, heredada de `tolocharadio`).

- **Tokens** (`apps/web/src/index.css`): variables por tema (`data-theme` =
  `auto|light|dark`) expuestas como utilidades de Tailwind: `surface`,
  `surface-raised`, `surface-soft`, `foreground`, `muted`, `soft`, `line`,
  `line-strong`, `brand`, `danger`, `danger-text` y sombras `shadow-sm`/`shadow-md`.
  Los errores usan siempre `danger-text` (contraste AA en ambos temas), nunca el ocre de marca.
- **Capa base**: anillo `:focus-visible` con el color de marca, color de selección,
  scrollbar fina y fuente del sistema (`system-ui`, sin fuentes externas).
- **Movimiento**: la clase `.aparecer` anima la entrada de paneles emergentes
  (150 ms). Con `prefers-reduced-motion: reduce` se anulan todas las animaciones
  y las transiciones pasan a ser instantáneas.
- **Barra del navegador**: dos `<meta name="theme-color">` con `media` cubren
  `auto`; `lib/tema.ts` las fija al elegir tema claro u oscuro.
- **Primitivas** (`apps/web/src/components/ui/`), sin dependencias:
  `BotonIcono` (44 px, `aria-label` obligatorio; `claseIcono()` para `NavLink`),
  `Boton` (`primario|secundario|peligro`; `claseBoton()` para enlaces),
  `Tarjeta` (`CLASE_TARJETA`), `Campo`/`Selector` (`CLASE_CAMPO`) y `Alerta`
  (`role="alert"` en color de peligro).
- **Paneles emergentes**: `hooks/usePopover.ts` gestiona apertura, Escape (con
  devolución del foco) y clic fuera.
- **Speed dial**: los mosaicos se colocan en una rejilla `auto-fill`
  (`CLASE_REJILLA` en `MosaicoFavorito.tsx`) cuyo ancho mínimo de columna es
  `--tile`, fijado por `estiloRejilla(tamaño)` según «Tamaño de enlaces»
  (de 4rem a 9rem). El mosaico es una tarjeta con área de imagen 4:3: imagen
  propia, favicon sobre `surface-soft` o monograma. En la portada se eleva al
  pasar el puntero; en Gestión no, para no interferir con el arrastre.
- **Monogramas**: `lib/monograma.ts` (`tonoDe`) calcula un tono estable 0–7 por
  dominio (FNV-1a, sin `www.`); la paleta `--mono-0…7` y `--mono-fg` está en
  `index.css` para cada tema, con contraste AA.
- **Carga**: mientras llegan grupos o favoritos se muestran fantasmas
  (`aria-hidden`, `motion-safe:animate-pulse`) con un único aviso
  `role="status"` oculto visualmente.
- **Anchos**: cabecera, portada y Gestión hasta `max-w-5xl`; Feeds a
  `max-w-3xl`; Config, Perfil, Login y Acerca de en `max-w-sm`.

## Referencia rápida

| Tema | Documento |
| --- | --- |
| Instalación y arranque | [instalacion](instalacion.md) |
| Despliegue + proxy inverso | [despliegue](despliegue.md) |
| API REST | [api](api.md) |
| Desarrollo y release | [desarrollo](desarrollo.md) |
