# Spec Delta

## MODIFIED Requirements

### Requirement: Speed dial con previsualización en la web

La web SHALL mostrar en `/` los grupos con sus mosaicos (imagen propia, favicon del sitio o monograma como respaldo), abriendo el destino en la misma o en nueva pestaña a elección, y ofrecer crear, editar, mover y borrar tras autenticación. El monograma SHALL mostrar la inicial del título sobre un fondo de tono derivado de forma estable del dominio, elegido de una paleta acorde al tema y con contraste de al menos 4,5:1.

#### Scenario: Mosaico con previsualización

- **WHEN** un usuario autenticado ve su startpage
- **THEN** cada favorito muestra su imagen propia, su favicon si carga (centrado sobre un fondo tintado suave), o su monograma si falla, sin bloquear el resto

#### Scenario: Monograma estable

- **WHEN** dos favoritos del mismo dominio caen al monograma, o el mismo favorito se ve en otra sesión o en otro navegador
- **THEN** su monograma usa el mismo tono de fondo, legible en tema claro y oscuro

#### Scenario: Apertura a elección

- **WHEN** un usuario activa un favorito
- **THEN** la web abre el destino según su preferencia (misma o nueva pestaña) y registra la visita

#### Scenario: Sin sesión en la web

- **WHEN** se visita `/` sin sesión válida
- **THEN** la web muestra la bienvenida sin mosaicos ni gestión

## ADDED Requirements

### Requirement: Respuesta visual del mosaico

Al pasar el puntero o recibir el foco de teclado, cada mosaico SHALL indicar que es activable con el borde de marca y una sombra suave. En la portada SHALL además elevarse ligeramente, salvo con movimiento reducido; en la gestión no SHALL elevarse, para no interferir con el arrastre.

#### Scenario: Puntero o foco en la portada

- **WHEN** el usuario pasa el ratón sobre un mosaico de la portada o lo enfoca con Tab
- **THEN** el mosaico muestra el borde de marca y la sombra y se eleva ligeramente

#### Scenario: Movimiento reducido

- **WHEN** el sistema pide movimiento reducido y el usuario pasa el ratón sobre un mosaico
- **THEN** el mosaico muestra el borde y la sombra sin desplazarse

#### Scenario: Mosaico en gestión

- **WHEN** el usuario pasa el ratón sobre un mosaico en `/gestion`
- **THEN** el mosaico muestra el borde y la sombra sin desplazarse, y el arrastre funciona igual que antes
