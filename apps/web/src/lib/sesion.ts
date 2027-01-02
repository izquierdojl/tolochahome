import { useSyncExternalStore } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { esApiError } from "./api.js";
import { useAuthStore } from "../stores/auth.js";
import { useAvisosStore } from "../stores/avisos.js";

/**
 * Lo que una sesión tiene en memoria o a medias no pasa a la siguiente. Observa el
 * almacén de sesión sin intervenir en su flujo: una sesión termina al salir, al
 * caducar o al pasar a otro usuario.
 */
let sesion = 0;

/** Identifica la sesión en curso; renovar el token del mismo usuario no la cambia. */
export const sesionActual = () => sesion;

/** Avisa cuando termina la sesión de un usuario; restaurarla o entrar no cuenta. */
export function alCambiarDeUsuario(accion: () => void): () => void {
  return useAuthStore.subscribe((estado, previo) => {
    if (previo.usuario && previo.usuario.id !== estado.usuario?.id) accion();
  });
}

// Se suscribe al cargar el módulo, antes que quienes lo importan.
alCambiarDeUsuario(() => {
  sesion += 1;
});

/** Número de sesiones terminadas; como `key`, remonta lo que mostraba la anterior. */
export function useSesionesTerminadas(): number {
  return useSyncExternalStore(useAuthStore.subscribe, sesionActual);
}

/** Claves de consulta que no son de un usuario: cualquier otra se descarta. */
const PUBLICAS = new Set<unknown>(["salud", "cita", "sesion"]);

/** Al terminar una sesión descarta sus datos, avisos y mutaciones aún sin enviar. */
export function aislarSesiones(cliente: QueryClient) {
  alCambiarDeUsuario(() => {
    useAvisosStore.getState().vaciar();
    cliente.removeQueries({ predicate: ({ queryKey }) => !PUBLICAS.has(queryKey[0]) });
    // En cola (`scope`) o sin red: si se reanudaran, saldrían con el token del usuario nuevo.
    const mutaciones = cliente.getMutationCache();
    for (const mutacion of mutaciones.getAll()) {
      if (mutacion.state.isPaused) mutaciones.remove(mutacion);
    }
  });
}

/** Llama a la API con el access en memoria; si caducó, renueva una vez y reintenta. */
export async function conSesion<T>(peticion: (token: string) => Promise<T>): Promise<T> {
  const inicio = sesion;
  const token = useAuthStore.getState().accessToken;
  if (!token) throw { status: 401, codigo: "NO_AUTORIZADO", mensaje: "Sin sesión" };
  try {
    return await peticion(token);
  } catch (err) {
    // Si la sesión ya es otra, ni se renueva ni se repite con el token del usuario nuevo.
    if (!esApiError(err) || err.status !== 401 || inicio !== sesion) throw err;
    const ok = await useAuthStore.getState().renovar();
    if (!ok || inicio !== sesion) throw err;
    const nuevo = useAuthStore.getState().accessToken;
    if (!nuevo) throw err;
    return peticion(nuevo);
  }
}
