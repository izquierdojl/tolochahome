import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, esApiError } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { moverEnLista } from "../lib/orden.js";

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
  const token = useAuthStore.getState().accessToken;
  if (!token) throw { status: 401, codigo: "NO_AUTORIZADO", mensaje: "Sin sesión" };
  try {
    return await peticion(token);
  } catch (err) {
    if (!esApiError(err) || err.status !== 401) throw err;
    const ok = await useAuthStore.getState().renovar();
    if (!ok) throw err;
    const nuevo = useAuthStore.getState().accessToken;
    if (!nuevo) throw err;
    return peticion(nuevo);
  }
}

export function useBookmarks(groupId?: string) {
  const estado = useAuthStore((s) => s.estado);
  return useQuery({
    queryKey: ["favoritos", groupId ?? "todos"],
    enabled: estado === "autenticada",
    queryFn: () =>
      conSesion((token) =>
        api<{ favoritos: Favorito[] }>(
          groupId ? `/api/v1/bookmarks?grupo=${encodeURIComponent(groupId)}` : "/api/v1/bookmarks",
          { token },
        ),
      ),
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

export function useBorrarFavorito() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) => api(`/api/v1/bookmarks/${id}`, { method: "DELETE", token })),
    onSuccess: invalidar,
  });
}

/** Por grupo con reordenados pendientes: orden confirmado por el servidor y si alguno falló. */
const tandas = new Map<string, { confirmado: Favorito[]; fallida: boolean }>();

/**
 * Reordena dentro de un grupo mostrando el nuevo orden antes de que responda el servidor.
 * Los reordenados seguidos forman una tanda: se envían de uno en uno y la caché solo se
 * restaura o se invalida cuando termina el último, para no pisar los que siguen en vuelo.
 */
export function useReordenarFavorito(groupId: string) {
  const cliente = useQueryClient();
  const clave = ["favoritos", groupId];
  const mutationKey = ["reordenar", groupId];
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
    onMutate: async ({ id, orden }) => {
      // Se cancela antes de escribir: cancelar después revertiría el orden optimista.
      const cancelacion = cliente.cancelQueries({ queryKey: clave });
      const previo = cliente.getQueryData<{ favoritos: Favorito[] }>(clave);
      if (previo) {
        if (cliente.isMutating({ mutationKey }) === 1) {
          tandas.set(groupId, { confirmado: previo.favoritos, fallida: false });
        }
        cliente.setQueryData(clave, { favoritos: moverEnLista(previo.favoritos, id, orden) });
      }
      await cancelacion;
    },
    onSuccess: (_datos, { id, orden }) => {
      const tanda = tandas.get(groupId);
      if (tanda) tanda.confirmado = moverEnLista(tanda.confirmado, id, orden);
    },
    onError: () => {
      const tanda = tandas.get(groupId);
      if (tanda) tanda.fallida = true;
    },
    onSettled: () => {
      if (cliente.isMutating({ mutationKey }) !== 1) return;
      const tanda = tandas.get(groupId);
      tandas.delete(groupId);
      if (tanda?.fallida) cliente.setQueryData(clave, { favoritos: tanda.confirmado });
      cliente.invalidateQueries({
        queryKey: ["favoritos"],
        // Los demás grupos con reordenados en vuelo se refrescan al acabar su tanda.
        predicate: ({ queryKey }) =>
          queryKey[1] === groupId ||
          !cliente.isMutating({ mutationKey: ["reordenar", queryKey[1]] }),
      });
      cliente.invalidateQueries({ queryKey: ["frecuentes"] });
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
