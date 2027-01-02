# Spec Delta

## ADDED Requirements

### Requirement: Reordenar favoritos en la portada

La portada `/` SHALL permitir reordenar los favoritos de un grupo arrastrándolos, con el dedo tras una pulsación larga o con el ratón, tanto en mosaicos como en filas. El arrastre SHALL limitarse al grupo del favorito y mostrar la posición de destino. «Frecuentes» no SHALL poder reordenarse.

#### Scenario: Reordenar con el dedo

- **WHEN** el usuario mantiene pulsado un favorito de un grupo, lo arrastra a otra posición y suelta
- **THEN** el favorito queda en esa posición sin abrirse, y el orden se conserva al recargar

#### Scenario: Reordenar con el ratón

- **WHEN** el usuario arrastra un favorito con el ratón a otra posición de su grupo
- **THEN** el favorito queda en esa posición sin abrirse, y el orden se conserva al recargar

#### Scenario: Reordenar en listas

- **WHEN** la presentación es «Listas» y el usuario arrastra una fila a otra posición del grupo
- **THEN** la fila queda en esa posición, igual que un mosaico en «Carpetas»

#### Scenario: Respuesta inmediata

- **WHEN** el usuario suelta el favorito en su nueva posición
- **THEN** la portada muestra el nuevo orden de inmediato, sin volver al anterior mientras se guarda

#### Scenario: Error al guardar el orden

- **WHEN** el sistema no puede guardar el nuevo orden
- **THEN** la portada recupera el orden anterior y muestra un aviso en español

#### Scenario: Soltar fuera del grupo

- **WHEN** el usuario arrastra un favorito y lo suelta sobre otro grupo
- **THEN** el favorito sigue perteneciendo a su grupo de origen

#### Scenario: Frecuentes sin reordenado

- **WHEN** el usuario intenta arrastrar un enlace de «Frecuentes»
- **THEN** el enlace no se mueve y el orden sigue siendo por visitas

### Requirement: Menú de acciones del favorito en la portada

Cada favorito de un grupo SHALL ofrecer en la portada un menú con «Abrir en esta pestaña», «Abrir en otra pestaña», «Cambiar nombre», «Cambiar enlace» y «Eliminar». SHALL abrirse con una pulsación larga sin mover el dedo, con el clic derecho o con el teclado, y sustituir al menú contextual del navegador sobre el enlace.

#### Scenario: Pulsación larga

- **WHEN** el usuario mantiene pulsado un favorito y suelta sin moverlo
- **THEN** aparece el menú con las cinco opciones, sin abrir el enlace ni mostrar el menú del navegador

#### Scenario: Clic derecho

- **WHEN** el usuario hace clic derecho sobre un favorito
- **THEN** aparece el mismo menú junto al puntero

#### Scenario: Teclado

- **WHEN** un favorito tiene el foco y se pulsa la tecla de menú o `Shift+F10`
- **THEN** se abre el menú con el foco en la primera opción, y las flechas recorren las opciones

#### Scenario: Cerrar sin elegir

- **WHEN** el menú está abierto y se pulsa `Escape` o fuera de él
- **THEN** el menú se cierra sin ejecutar ninguna acción ni abrir ningún enlace, y con `Escape` el foco vuelve al favorito

#### Scenario: Menú dentro de la pantalla

- **WHEN** se abre el menú de un favorito situado junto a un borde en un viewport de 360 px
- **THEN** el menú se ve completo, sin desplazamiento horizontal y con opciones de al menos 44 px de alto

#### Scenario: Menú en Frecuentes

- **WHEN** se abre el menú de un enlace de «Frecuentes»
- **THEN** ofrece solo «Abrir en esta pestaña» y «Abrir en otra pestaña»

### Requirement: Abrir desde el menú de acciones

Las opciones de abrir del menú SHALL usar la pestaña indicada, con independencia de la preferencia de apertura configurada y sin modificarla, y SHALL registrar la visita.

#### Scenario: Abrir en otra pestaña

- **WHEN** la preferencia es «misma pestaña» y el usuario elige «Abrir en otra pestaña»
- **THEN** el destino se abre en una pestaña nueva, se registra la visita y la preferencia no cambia

#### Scenario: Abrir en esta pestaña

- **WHEN** la preferencia es «nueva pestaña» y el usuario elige «Abrir en esta pestaña»
- **THEN** el destino se abre en la pestaña actual, se registra la visita y la preferencia no cambia

### Requirement: Cambiar nombre y enlace desde la portada

«Cambiar nombre» y «Cambiar enlace» SHALL abrir un diálogo con un único campo, relleno con el valor actual y con los mismos límites que la gestión. La dirección SHALL admitirse sin esquema, anteponiendo `https://`. Cambiar un dato no SHALL alterar los demás, incluida la imagen propia.

#### Scenario: Cambiar nombre

- **WHEN** el usuario elige «Cambiar nombre», escribe un título válido y guarda
- **THEN** el diálogo se cierra y la portada muestra el nuevo título, también en «Frecuentes», sin recargar

#### Scenario: Cambiar enlace

- **WHEN** el usuario elige «Cambiar enlace», escribe `ejemplo.com` y guarda
- **THEN** el favorito pasa a apuntar a `https://ejemplo.com/` y conserva su título, su posición y su imagen propia

#### Scenario: Valor no válido o error al guardar

- **WHEN** el valor no es válido o el sistema no puede guardarlo
- **THEN** el diálogo sigue abierto con lo escrito y muestra un mensaje en español

#### Scenario: Cancelar

- **WHEN** el usuario cancela el diálogo o pulsa `Escape`
- **THEN** el diálogo se cierra sin cambiar el favorito

### Requirement: Eliminar favoritos desde la portada

«Eliminar» SHALL pedir confirmación indicando el título del favorito antes de borrarlo.

#### Scenario: Confirmar

- **WHEN** el usuario elige «Eliminar» y confirma
- **THEN** el favorito desaparece de su grupo y de «Frecuentes», y el contador del grupo se actualiza sin recargar

#### Scenario: Rechazar

- **WHEN** el usuario elige «Eliminar» y no confirma
- **THEN** el favorito se conserva

#### Scenario: Error al borrar

- **WHEN** el sistema no puede borrar el favorito
- **THEN** el favorito sigue en la portada y se muestra un aviso en español
