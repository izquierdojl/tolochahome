# bookmarks Specification

## Purpose

Da a cada usuario su speed dial: mosaicos de favoritos con previsualización dentro de sus grupos, con contador de visitas para ordenar por uso.

## Requirements

### Requirement: Crear favoritos

El sistema SHALL permitir a un usuario autenticado crear favoritos en uno de sus grupos, con título (≤150) y URL http/https (≤2000), asignándoles el siguiente orden libre del grupo.

#### Scenario: Creación válida

- **WHEN** un usuario crea un favorito con título y URL válidos en un grupo propio
- **THEN** el sistema lo guarda y lo devuelve con `201`

#### Scenario: URL o grupo inválidos

- **WHEN** la URL no es http/https, supera 2000 caracteres o el grupo no es propio
- **THEN** el sistema responde `400` (datos) o `404` (grupo ajeno o inexistente)

#### Scenario: Sin sesión

- **WHEN** se crea un favorito sin sesión válida
- **THEN** el sistema responde `401`

### Requirement: Listar favoritos

El sistema SHALL devolver los favoritos propios, filtrables por grupo y ordenados por `orden`, sin mezclar nunca favoritos de otros usuarios.

#### Scenario: Listado por grupo

- **WHEN** un usuario pide los favoritos de un grupo propio
- **THEN** el sistema devuelve solo esos, ordenados

#### Scenario: Listado ajeno

- **WHEN** se piden favoritos de un grupo ajeno o inexistente
- **THEN** el sistema responde `404`

### Requirement: Editar, mover y reordenar favoritos

El sistema SHALL permitir editar título y URL de un favorito propio, moverlo a otro grupo propio (al final de ese grupo) y cambiar su posición con orden contiguo, tanto por arrastre como por botones.

#### Scenario: Edición válida

- **WHEN** un usuario edita título o URL con valores válidos
- **THEN** el sistema actualiza y devuelve el favorito

#### Scenario: Mover de grupo

- **WHEN** un usuario mueve un favorito a otro grupo propio
- **THEN** el sistema lo coloca al final del destino y compacta el origen

#### Scenario: Reordenar por arrastre

- **WHEN** un usuario arrastra un favorito a otra posición de su grupo
- **THEN** la web muestra un indicador visual del destino y, al soltar, el sistema guarda el orden contiguo resultante

#### Scenario: Favorito ajeno

- **WHEN** se opera sobre un favorito de otro usuario
- **THEN** el sistema responde `404`

### Requirement: Borrar favoritos e integridad con grupos

El sistema SHALL permitir borrar un favorito propio, y borrar un grupo SHALL borrar en cascada sus favoritos sin dejar huérfanos.

#### Scenario: Borrado propio

- **WHEN** un usuario borra un favorito suyo
- **THEN** el sistema lo elimina y responde éxito

#### Scenario: Borrado en cascada

- **WHEN** un usuario borra un grupo con favoritos
- **THEN** el sistema elimina el grupo y todos sus favoritos

### Requirement: Contar visitas

El sistema SHALL ofrecer registrar cada apertura de un favorito propio, incrementando su contador para futuros ordenados por uso.

#### Scenario: Visita registrada

- **WHEN** se registra la visita de un favorito propio
- **THEN** el sistema incrementa su contador y responde éxito

### Requirement: Imagen personalizada del favorito

El sistema SHALL permitir elegir por favorito entre favicon automático o una imagen propia subida al servidor (png, jpeg, webp o gif de hasta 1 MB), visible solo para su dueño y eliminada al borrar el favorito.

#### Scenario: Subida válida

- **WHEN** un usuario sube una imagen válida para un favorito propio eligiendo imagen propia
- **THEN** el sistema la guarda privada, la asocia y el mosaico la muestra en lugar del favicon

#### Scenario: Fichero inválido

- **WHEN** se sube un tipo no permitido o más de 1 MB
- **THEN** el sistema responde `400` y no guarda nada

#### Scenario: Acceso ajeno a imagen

- **WHEN** se pide la imagen de un favorito de otro usuario
- **THEN** el sistema responde `404`

### Requirement: Grupos plegables

La web SHALL permitir plegar cada grupo como una persiana, recordando el estado por dispositivo; plegado solo muestra cabecera y conteo.

#### Scenario: Plegar y recordar

- **WHEN** un usuario pliega un grupo y recarga la página
- **THEN** el grupo sigue plegado mostrando cabecera y conteo

### Requirement: Vista previa del contenido

El sistema SHALL ofrecer previsualizar una URL antes de guardarla: extrae el título (og:title o `<title>`) y descarga su og:image al almacén privado (mismos tipos y tope que la subida), rechazando destinos no públicos.

#### Scenario: Previsualización válida

- **WHEN** se previsualiza una URL pública con og:image
- **THEN** el sistema devuelve título e imagen lista para asociar al crear el favorito

#### Scenario: Destino no público o sin imagen

- **WHEN** la URL no es http/https, resuelve a red privada o no ofrece imagen válida
- **THEN** el sistema responde `400` sin guardar nada

### Requirement: Responsive móvil y táctil

La web SHALL ser usable en viewport de 360 px: mosaicos y grupos sin scroll horizontal indeseado, objetivos táctiles de al menos 44 px y DnD operativo con el dedo.

#### Scenario: Móvil 360 px

- **WHEN** se abre la startpage a 360 px de ancho
- **THEN** todo el contenido es alcanzable sin scroll horizontal y los controles responden al tacto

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

### Requirement: Enlaces frecuentes

El sistema SHALL ofrecer al usuario autenticado una vista de sus enlaces frecuentes: sus propios favoritos con `visitas > 0`, ordenados por número de visitas descendente (desempate por `orden` ascendente y luego título) y limitados a 12; la vista SHALL ser de solo lectura y quedar aislada por usuario.

#### Scenario: Orden por uso

- **WHEN** un usuario pide sus enlaces frecuentes y tiene favoritos con visitas
- **THEN** recibe hasta 12 favoritos propios con `visitas > 0`, de más a menos visitado, y a igual número por `orden` y título

#### Scenario: Sin clics

- **WHEN** el usuario no tiene ningún favorito con visitas
- **THEN** la vista devuelve una lista vacía

#### Scenario: Aislado por usuario

- **WHEN** un usuario pide sus enlaces frecuentes
- **THEN** nunca se incluyen favoritos de otros usuarios

#### Scenario: Sin sesión

- **WHEN** se piden los enlaces frecuentes sin sesión válida
- **THEN** el sistema responde `401`

#### Scenario: Refleja el estado actual

- **WHEN** un favorito o su grupo se borra, o el favorito acumula visitas
- **THEN** la vista refleja el cambio en la siguiente consulta, sin datos duplicados ni sincronización aparte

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
