# apariencia Specification

## Purpose

Define la base visual común de la web de TolochaHome: cómo se ve el foco, qué tipografía y colores semánticos se usan, cómo sigue el navegador al tema y cómo se comportan las animaciones, para que toda pantalla sea coherente, accesible y sobria.

## Requirements

### Requirement: Foco visible con teclado

Todo elemento interactivo de la web (enlaces, botones, campos, desplegables, pestañas y mosaicos) SHALL mostrar un indicador de foco visible, con el color de marca y separado del borde, cuando recibe el foco con el teclado, en tema claro y oscuro. El indicador no SHALL aparecer al pulsar con ratón o dedo.

#### Scenario: Navegación con tabulador

- **WHEN** el usuario recorre la portada con la tecla Tab
- **THEN** cada control que recibe el foco muestra un anillo visible del color de marca

#### Scenario: Pulsación con ratón

- **WHEN** el usuario pulsa un botón con el ratón
- **THEN** el botón no muestra el anillo de foco de teclado

### Requirement: Tipografía del sistema

La web SHALL usar la pila de fuentes del sistema operativo (`system-ui` y equivalentes) sin descargar fuentes de terceros, de forma que el texto se muestre de inmediato y sin peticiones externas.

#### Scenario: Sin fuentes externas

- **WHEN** se carga cualquier página
- **THEN** no se hace ninguna petición de fuentes y el texto usa la fuente de interfaz del sistema

### Requirement: Color semántico de error

Los mensajes de error y los estados de fallo SHALL usar un color de peligro propio, distinto del color de marca, con contraste de al menos 4,5:1 sobre su fondo en tema claro y oscuro. Los avisos informativos y de éxito no SHALL usar el color de peligro.

#### Scenario: Error de formulario en tema oscuro

- **WHEN** falla el envío de un formulario con el tema oscuro activo
- **THEN** el mensaje se muestra en el color de peligro, distinguible del ocre de marca y legible con contraste AA

#### Scenario: Error de feed

- **WHEN** un feed no se pudo actualizar
- **THEN** su indicador y su aviso de error usan el color de peligro

### Requirement: Color de la barra del navegador según el tema

La web SHALL declarar un `theme-color` acorde al tema visible: en modo `auto`, el oscuro o el claro según la preferencia del sistema; con un tema fijado a mano, el de ese tema, y SHALL actualizarlo al cambiar de tema sin recargar.

#### Scenario: Tema claro fijado

- **WHEN** el usuario fija el tema claro en un navegador móvil
- **THEN** la barra del navegador adopta el color claro de la superficie

#### Scenario: Modo automático

- **WHEN** el tema está en `auto` y el sistema prefiere el modo claro
- **THEN** la barra del navegador usa el color claro, y el oscuro si el sistema prefiere el modo oscuro

### Requirement: Animaciones breves y movimiento reducido

Los paneles emergentes de la cabecera (tiempo, cita y menú) SHALL aparecer con una animación breve (como máximo 200 ms) de opacidad y desplazamiento corto. Cuando el sistema pide movimiento reducido, la web SHALL anular las animaciones y reducir a un instante las transiciones, sin perder funcionalidad.

#### Scenario: Abrir un panel

- **WHEN** el usuario abre el panel del tiempo
- **THEN** el panel aparece con una transición suave y corta

#### Scenario: Movimiento reducido

- **WHEN** el sistema tiene activado `prefers-reduced-motion: reduce`
- **THEN** los paneles aparecen sin animación y las transiciones de la web no se aprecian

### Requirement: Estados de interacción coherentes

Los botones y enlaces de icono SHALL mostrar un estado al pasar el puntero (fondo sutil), un estado deshabilitado atenuado y un objetivo táctil de al menos 44×44 px, de forma uniforme en toda la web, sin cambiar sus etiquetas accesibles.

#### Scenario: Puntero sobre un icono de la cabecera

- **WHEN** el usuario pasa el ratón sobre un icono de navegación
- **THEN** el icono muestra un fondo sutil que indica que es pulsable

#### Scenario: Iconos en lugar de glifos

- **WHEN** se muestran los controles de plegar, arrastrar, recargar vista previa o confirmar imagen
- **THEN** se representan con iconos SVG del mismo estilo que el resto, no con caracteres de texto
