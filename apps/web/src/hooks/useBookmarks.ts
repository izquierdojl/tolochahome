import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, esApiError } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { moverEnLista, ordenarComo } from "../lib/orden.js";
import { useAvisosStore } from "../stores/avisos.js";
import { alCambiarDeUsuario, sesionActual } from "../lib/sesion.js";

export interface Favorito {
  id: string;
  groupId: string;
  titulo: string;
  url: string;
  orden: number;
  visitas: number;
  imagen: string | null;
}

/** Llama a la API con el access en memoria; si caducó, renueva una vez y reintenta. */
async function conSesion<T>(peticion: (token: string) => Promise<T>): Promise<T> {
  const sesion = sesionActual();
  const token = useAuthStore.getState().accessToken;
  if (!token) throw { status: 401, codigo: "NO_AUTORIZADO", mensaje: "Sin sesión" };
  try {
    return await peticion(token);
  } catch (err) {
    // Si la sesión ya es otra, ni se renueva ni se repite con el token del usuario nuevo.
    if (!esApiError(err) || err.status !== 401 || sesion !== sesionActual()) throw err;
    const ok = await useAuthStore.getState().renovar();
    if (!ok || sesion !== sesionActual()) throw err;
    const nuevo = useAuthStore.getState().accessToken;
    if (!nuevo) throw err;
    return peticion(nuevo);
  }
}

/**
 * Grupos con reordenados pendientes: el orden que debe verse (`deseado`), el último
 * confirmado por el servidor y si alguno falló.
 */
const tandas = new Map<string, { deseado: Favorito[]; confirmado: Favorito[]; fallida: boolean }>();
alCambiarDeUsuario(() => tandas.clear());

export function useBookmarks(groupId?: string) {
  const estado = useAuthStore((s) => s.estado);
  return useQuery({
    queryKey: ["favoritos", groupId ?? "todos"],
    enabled: estado === "autenticada",
    queryFn: async () => {
      const res = await conSesion((token) =>
        api<{ favoritos: Favorito[] }>(
          groupId ? `/api/v1/bookmarks?grupo=${encodeURIComponent(groupId)}` : "/api/v1/bookmarks",
          { token },
        ),
      );
      // Con reordenados pendientes, el servidor aún responde con el orden antiguo.
      const tanda = groupId ? tandas.get(groupId) : undefined;
      return tanda ? { favoritos: ordenarComo(res.favoritos, tanda.deseado) } : res;
    },
    select: (res) => res.favoritos,
  });
}

export function useFrecuentes() {
  const estado = useAuthStore((s) => s.estado);
  return useQuery({
    queryKey: ["frecuentes"],
    enabled: estado === "autenticada",
    queryFn: () =>
      conSesion((token) =>
        api<{ favoritos: Favorito[] }>("/api/v1/bookmarks/frecuentes", { token }),
      ),
    select: (res) => res.favoritos,
  });
}

function useInvalidar() {
  const cliente = useQueryClient();
  return () => {
    cliente.invalidateQueries({ queryKey: ["favoritos"] });
    cliente.invalidateQueries({ queryKey: ["grupos"] });
    cliente.invalidateQueries({ queryKey: ["frecuentes"] });
  };
}

export function useCrearFavorito() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (datos: { groupId: string; titulo: string; url: string; imagen?: string }) =>
      conSesion((token) =>
        api<{ favorito: Favorito }>("/api/v1/bookmarks", {
          method: "POST",
          body: datos,
          token,
        }),
      ),
    onSuccess: invalidar,
  });
}

export interface EdicionFavorito {
  id: string;
  titulo?: string;
  url?: string;
  groupId?: string;
  orden?: number;
  imagen?: string | null;
}

export function useEditarFavorito() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: ({ id, ...cambios }: EdicionFavorito) =>
      conSesion((token) =>
        api<{ favorito: Favorito }>(`/api/v1/bookmarks/${id}`, {
          method: "PUT",
          body: cambios,
          token,
        }),
      ),
    onSuccess: invalidar,
  });
}

/** `alFallar` se ejecuta aunque el componente que borra ya se haya desmontado. */
export function useBorrarFavorito(alFallar?: (error: unknown) => void) {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) => api(`/api/v1/bookmarks/${id}`, { method: "DELETE", token })),
    onMutate: () => ({ sesion: sesionActual() }),
    onSuccess: invalidar,
    onError: (error, _id, contexto) => {
      if (contexto?.sesion === sesionActual()) alFallar?.(error);
    },
  });
}

/**
 * Reordena dentro de un grupo mostrando el nuevo orden antes de que responda el servidor.
 * Los reordenados seguidos forman una tanda: se envían de uno en uno y solo cuando termina
 * el último se refresca la caché y, si alguno falló, se recupera el orden confirmado.
 */
export function useReordenarFavorito(groupId: string) {
  const cliente = useQueryClient();
  const invalidar = useInvalidar();
  const clave = ["favoritos", groupId];
  const mutationKey = ["reordenar", groupId];

  function aplicarOrden(referencia: Favorito[]) {
    const actual = cliente.getQueryData<{ favoritos: Favorito[] }>(clave);
    if (actual) {
      cliente.setQueryData(clave, { favoritos: ordenarComo(actual.favoritos, referencia) });
    }
  }

  return useMutation({
    mutationKey,
    scope: { id: `reordenar-${groupId}` },
    mutationFn: ({ id, orden }: { id: string; orden: number }) =>
      conSesion((token) =>
        api<{ favorito: Favorito }>(`/api/v1/bookmarks/${id}`, {
          method: "PUT",
          body: { orden },
          token,
        }),
      ),
    onMutate: ({ id, orden }) => {
      const contexto = { sesion: sesionActual() };
      const previo = cliente.getQueryData<{ favoritos: Favorito[] }>(clave)?.favoritos;
      if (!previo) return contexto;
      let tanda = tandas.get(groupId);
      if (!tanda || cliente.isMutating({ mutationKey }) === 1) {
        tanda = { deseado: previo, confirmado: previo, fallida: false };
        tandas.set(groupId, tanda);
        useAvisosStore.getState().cerrar("orden");
      }
      tanda.deseado = moverEnLista(previo, id, orden);
      aplicarOrden(tanda.deseado);
      return contexto;
    },
    // Lo que termine después de cambiar de usuario no toca tandas ni avisos.
    onSuccess: (_datos, { id, orden }, contexto) => {
      if (contexto?.sesion !== sesionActual()) return;
      const tanda = tandas.get(groupId);
      if (tanda) tanda.confirmado = moverEnLista(tanda.confirmado, id, orden);
    },
    onError: (_error, _variables, contexto) => {
      if (contexto?.sesion !== sesionActual()) return;
      const tanda = tandas.get(groupId);
      if (tanda) tanda.fallida = true;
      // Aquí y no en el componente, que puede haberse desmontado.
      useAvisosStore.getState().avisar("orden", "No se pudo guardar el nuevo orden.");
    },
    onSettled: (_datos, _error, _variables, contexto) => {
      if (contexto?.sesion !== sesionActual()) return;
      if (cliente.isMutating({ mutationKey }) !== 1) return;
      const tanda = tandas.get(groupId);
      tandas.delete(groupId);
      if (tanda?.fallida) aplicarOrden(tanda.confirmado);
      invalidar();
    },
  });
}

export function useRegistrarVisita() {
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) => api(`/api/v1/bookmarks/${id}/visita`, { method: "POST", token })),
  });
}

async function subirFichero(token: string, id: string, fichero: File): Promise<Favorito> {
  const cuerpo = new FormData();
  cuerpo.append("imagen", fichero);
  const res = await fetch(`/api/v1/bookmarks/${id}/imagen`, {
    method: "POST",
    credentials: "include",
    headers: { Authorization: `Bearer ${token}` },
    body: cuerpo,
  });
  const datos = (await res.json().catch(() => undefined)) as
    | { favorito?: Favorito; error?: { codigo?: string; mensaje?: string } }
    | undefined;
  if (!res.ok) {
    throw {
      status: res.status,
      codigo: datos?.error?.codigo ?? "ERROR_DESCONOCIDO",
      mensaje: datos?.error?.mensaje ?? `Error ${res.status}`,
    };
  }
  return datos!.favorito!;
}

export function useSubirImagen() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: ({ id, fichero }: { id: string; fichero: File }) =>
      conSesion((token) => subirFichero(token, id, fichero)),
    onSuccess: invalidar,
  });
}

export function useQuitarImagen() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) =>
        api<{ favorito: Favorito }>(`/api/v1/bookmarks/${id}/imagen`, {
          method: "DELETE",
          token,
        }),
      ),
    onSuccess: invalidar,
  });
}

export interface VistaPrevia {
  titulo: string | null;
  imagen: string | null;
}

export function usePrevisualizar() {
  return useMutation({
    mutationFn: (url: string) =>
      conSesion((token) =>
        api<VistaPrevia>("/api/v1/bookmarks/previsualizar", {
          method: "POST",
          body: { url },
          token,
        }),
      ),
  });
}
