# Spec Delta

## ADDED Requirements

### Requirement: Aislamiento de datos entre sesiones en el navegador

Cuando una sesión termina (salir, caducar o pasar a otro usuario), la web SHALL descartar los datos privados que tenía en memoria, de modo que el siguiente usuario de la misma pestaña no los vea en ningún momento.

#### Scenario: Otra cuenta en la misma pestaña

- **WHEN** un usuario sale y otro entra sin recargar, y sus datos aún no han llegado
- **THEN** la web muestra la carga, sin grupos, enlaces, feeds, buscadores ni ciudades del anterior

#### Scenario: Cambio de cuenta desde otra pestaña

- **WHEN** en otra pestaña se inicia sesión con otra cuenta y esta pestaña renueva su acceso
- **THEN** la página deja de mostrar los datos de la cuenta anterior y carga los de la nueva

#### Scenario: Renovación del mismo usuario

- **WHEN** el acceso caduca y se renueva para el mismo usuario
- **THEN** los datos siguen a la vista, sin volver a la carga inicial

### Requirement: Peticiones pendientes de una sesión terminada

Una petición iniciada en una sesión SHALL NOT enviarse ni reintentarse con las credenciales de otra.

#### Scenario: Respuesta de acceso caducado tras cambiar de cuenta

- **WHEN** una petición del primer usuario recibe `401` cuando ya ha entrado el segundo
- **THEN** no se renueva ni se repite

#### Scenario: Cambios en espera sin red

- **WHEN** un cambio queda en espera sin red, el usuario sale y entra otro, y vuelve la red
- **THEN** el cambio en espera no se envía
