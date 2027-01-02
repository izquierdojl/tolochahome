import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { conSesion } from "../lib/sesion.js";

export interface Grupo {
  id: string;
  nombre: string;
  orden: number;
  favoritos: number;
  color: string | null;
}

const CLAVE = ["grupos"];

export function useGroups() {
  const estado = useAuthStore((s) => s.estado);
  return useQuery({
    queryKey: CLAVE,
    enabled: estado === "autenticada",
    queryFn: () =>
      conSesion((token) => api<{ grupos: Grupo[] }>("/api/v1/groups", { token })),
    select: (res) => res.grupos,
  });
}

function useInvalidar() {
  const cliente = useQueryClient();
  return () => cliente.invalidateQueries({ queryKey: CLAVE });
}

export function useCrearGrupo() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (datos: { nombre: string; color?: string | null }) =>
      conSesion((token) =>
        api<{ grupo: Grupo }>("/api/v1/groups", { method: "POST", body: datos, token }),
      ),
    onSuccess: invalidar,
  });
}

export function useRenombrarGrupo() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: ({ id, nombre, color }: { id: string; nombre?: string; color?: string | null }) =>
      conSesion((token) =>
        api(`/api/v1/groups/${id}`, { method: "PUT", body: { nombre, color }, token }),
      ),
    onSuccess: invalidar,
  });
}

export function useMoverGrupo() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: ({ id, orden }: { id: string; orden: number }) =>
      conSesion((token) =>
        api(`/api/v1/groups/${id}`, { method: "PUT", body: { orden }, token }),
      ),
    onSuccess: invalidar,
  });
}

export function useBorrarGrupo() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) => api(`/api/v1/groups/${id}`, { method: "DELETE", token })),
    onSuccess: invalidar,
  });
}
