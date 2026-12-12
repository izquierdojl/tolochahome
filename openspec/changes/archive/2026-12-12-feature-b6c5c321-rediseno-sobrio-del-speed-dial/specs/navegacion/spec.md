# Spec Delta

## ADDED Requirements

### Requirement: Rejilla alineada de mosaicos

En el modo «Carpetas», los mosaicos de cada sección de la portada (grupos y «Frecuentes») SHALL colocarse en una rejilla de columnas de igual anchura que ocupe el ancho disponible, con el mismo espacio entre filas y columnas. El nivel de «Tamaño de enlaces» SHALL fijar el ancho mínimo de columna, de modo que niveles mayores dan menos columnas. La rejilla SHALL funcionar a 360 px sin desplazamiento horizontal y con objetivos táctiles de al menos 44 px.

#### Scenario: Bordes alineados

- **WHEN** una sección tiene más mosaicos de los que caben en una fila
- **THEN** las filas completas ocupan el mismo ancho, los mosaicos de cada columna quedan alineados y el borde derecho no queda irregular

#### Scenario: Tamaño respetado

- **WHEN** el usuario cambia «Tamaño de enlaces» de «Mediano» a «Grande»
- **THEN** caben menos mosaicos por fila y cada mosaico es más grande, sin recargar la página

#### Scenario: Móvil estrecho

- **WHEN** se ve la portada a 360 px con el tamaño «Diminuto»
- **THEN** caben más mosaicos por fila que con «Mediano», sin desplazamiento horizontal

### Requirement: Esqueletos de carga en la portada

Mientras se cargan los grupos o los favoritos de una sección, la portada SHALL mostrar marcadores de posición con la forma del contenido esperado (mosaicos o filas según el modo) en lugar de un texto de carga. Los marcadores SHALL tener un pulso suave que se anula con movimiento reducido, y SHALL ocultarse a las tecnologías de asistencia, que reciben un único aviso de carga.

#### Scenario: Primera carga

- **WHEN** el usuario abre la portada y los favoritos de un grupo aún no han llegado
- **THEN** la sección muestra mosaicos fantasma hasta que se sustituyen por los reales

#### Scenario: Lector de pantalla durante la carga

- **WHEN** un lector de pantalla recorre la portada mientras carga
- **THEN** anuncia que el contenido se está cargando y no lee cada marcador fantasma

### Requirement: Ancho de la portada en escritorio

En pantallas anchas, la portada `/` y la gestión `/gestion` SHALL aprovechar un ancho de contenido mayor que el de las pantallas de formulario (hasta unos 1024 px), con la cabecera alineada a ese ancho; la lista de feeds SHALL mantener un ancho de lectura cómodo y las pantallas de configuración, perfil y acceso SHALL seguir estrechas.

#### Scenario: Monitor de escritorio

- **WHEN** el usuario abre la portada en una ventana de 1440 px
- **THEN** el speed dial ocupa hasta unos 1024 px centrados y muestra más mosaicos por fila que en una ventana de 768 px

#### Scenario: Feeds en escritorio

- **WHEN** el usuario abre `/feeds` en una ventana de 1440 px
- **THEN** las entradas mantienen un ancho de lectura limitado y no se estiran a todo el contenedor

### Requirement: Secciones de grupo como tarjetas sobrias

Cada sección de la portada (grupos y «Frecuentes») SHALL mostrarse como una tarjeta con fondo elevado sutil, borde fino y esquinas redondeadas. El color propio del grupo, si lo tiene, SHALL mostrarse como un punto de color junto al nombre del grupo, tanto en la sección como en su pestaña de la disposición «Barra». El contador de favoritos SHALL mostrarse de forma discreta junto al control «abrir todos».

#### Scenario: Grupo con color

- **WHEN** un grupo tiene color asignado
- **THEN** su sección y su pestaña muestran un punto de ese color junto al nombre

#### Scenario: Grupo sin color

- **WHEN** un grupo no tiene color
- **THEN** su sección se muestra sin punto de color y la pestaña activa usa el acento de marca
