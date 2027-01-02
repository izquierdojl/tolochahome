import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { conSesion } from "../lib/sesion.js";

export interface Favorito {
  id: string;
  groupId: string;
  titulo: string;
  url: string;
  orden: number;
  visitas: number;
  imagen: string | null;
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

export function useRegistrarVisita() {  return useMutation({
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
