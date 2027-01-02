import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuthStore } from "../stores/auth.js";
import { conSesion } from "../lib/sesion.js";

export interface Ciudad {
  id: string;
  nombre: string;
  lat: number;
  lon: number;
  orden: number;
  porDefecto: boolean;
}

const CLAVE = ["ciudades"] as const;

export function useCiudades() {
  const estado = useAuthStore((s) => s.estado);
  return useQuery({
    queryKey: CLAVE,
    enabled: estado === "autenticada",
    queryFn: () =>
      conSesion((token) => api<{ ciudades: Ciudad[] }>("/api/v1/weather-locations", { token })),
    select: (res) => res.ciudades,
  });
}

function useInvalidar() {
  const cliente = useQueryClient();
  return () => {
    cliente.invalidateQueries({ queryKey: CLAVE });
    cliente.invalidateQueries({ queryKey: ["tiempo"] });
  };
}

export interface DatosCiudad {
  nombre: string;
  lat: number;
  lon: number;
  porDefecto?: boolean;
}

export function useCrearCiudad() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (datos: DatosCiudad) =>
      conSesion((token) =>
        api<{ ciudad: Ciudad }>("/api/v1/weather-locations", { method: "POST", body: datos, token }),
      ),
    onSuccess: invalidar,
  });
}

export interface EdicionCiudad {
  id: string;
  nombre?: string;
  orden?: number;
  porDefecto?: boolean;
}

export function useEditarCiudad() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: ({ id, ...cambios }: EdicionCiudad) =>
      conSesion((token) =>
        api<{ ciudad: Ciudad }>(`/api/v1/weather-locations/${id}`, {
          method: "PUT",
          body: cambios,
          token,
        }),
      ),
    onSuccess: invalidar,
  });
}

export function useBorrarCiudad() {
  const invalidar = useInvalidar();
  return useMutation({
    mutationFn: (id: string) =>
      conSesion((token) => api(`/api/v1/weather-locations/${id}`, { method: "DELETE", token })),
    onSuccess: invalidar,
  });
}
