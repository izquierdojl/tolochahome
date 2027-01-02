import type { QueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/auth.js";
import { useAvisosStore } from "../stores/avisos.js";

/**
 * Lo que una sesión deja a medias no pasa a la siguiente. Observa el almacén de
 * sesión, sin intervenir en su flujo: cambia al salir, al caducar y al entrar.
 */
let sesion = 0;

/** Identifica la sesión en curso; renovar el token del mismo usuario no la cambia. */
export const sesionActual = () => sesion;

export function alCambiarDeUsuario(accion: () => void): () => void {
  return useAuthStore.subscribe((estado, previo) => {
    if (estado.usuario?.id !== previo.usuario?.id) accion();
  });
}

// Se suscribe al cargar el módulo, antes que quienes lo importan.
alCambiarDeUsuario(() => {
  sesion += 1;
});

/** Al cambiar de usuario descarta los avisos y las mutaciones que aún no se han enviado. */
export function aislarSesiones(cliente: QueryClient) {
  alCambiarDeUsuario(() => {
    useAvisosStore.getState().vaciar();
    // En cola (`scope`) o sin red: si se reanudaran, saldrían con el token del usuario nuevo.
    const mutaciones = cliente.getMutationCache();
    for (const mutacion of mutaciones.getAll()) {
      if (mutacion.state.isPaused) mutaciones.remove(mutacion);
    }
  });
}
