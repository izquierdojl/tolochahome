# Spec Delta

## MODIFIED Requirements

### Requirement: Speed dial como portada limpia

La página `/` para usuarios autenticados SHALL mostrar grupos con mosaicos o filas y persianas para ver y abrir, sin controles de edición ni borrado visibles sobre los grupos o enlaces y sin formularios desplegados por defecto; la gestión completa vive en `/gestion`, salvo las acciones bajo demanda: el alta rápida de enlace en los controles superiores, y el reordenado y el menú de acciones de cada enlace.

#### Scenario: Portada limpia

- **WHEN** un usuario autenticado entra en `/`
- **THEN** ve sus grupos y mosaicos sin formularios abiertos ni controles de edición o borrado sobre los grupos o enlaces

#### Scenario: Selección y apertura

- **WHEN** elige un grupo o activa un mosaico
- **THEN** filtra o abre el destino según su preferencia, sin salir de la portada

#### Scenario: Acciones bajo demanda

- **WHEN** el usuario mantiene pulsado un enlace o hace clic derecho sobre él
- **THEN** aparecen sus acciones, y al cerrarlas la portada vuelve a verse sin controles de edición

## ADDED Requirements

### Requirement: Convivencia de gestos en la portada

En interfaces táctiles, la portada SHALL distinguir los gestos sobre un enlace: el toque corto lo abre, el movimiento inmediato desplaza la página o cambia de grupo, y solo la pulsación larga lo levanta para arrastrarlo o mostrar su menú. El enlace SHALL indicar visualmente que se ha levantado.

#### Scenario: Toque corto

- **WHEN** el usuario toca un enlace y suelta enseguida
- **THEN** el enlace se abre según la preferencia de apertura

#### Scenario: Desplazamiento desde un enlace

- **WHEN** el usuario apoya el dedo en un enlace y lo mueve enseguida en vertical
- **THEN** la página se desplaza, sin levantar el enlace ni abrirlo

#### Scenario: Cambio de grupo desde un enlace

- **WHEN** en la disposición «Barra» el usuario apoya el dedo en un enlace y lo mueve enseguida en horizontal más allá del umbral
- **THEN** cambia al grupo contiguo, sin levantar el enlace ni abrirlo

#### Scenario: Arrastre sin cambio de grupo

- **WHEN** en la disposición «Barra» el usuario levanta un enlace con una pulsación larga y lo arrastra en horizontal
- **THEN** solo se mueve el enlace, sin desplazar el contenido ni cambiar de grupo

#### Scenario: Toque tras un arrastre o un menú

- **WHEN** el usuario termina un arrastre o cierra el menú y después toca un enlace
- **THEN** el enlace se abre con un solo toque
