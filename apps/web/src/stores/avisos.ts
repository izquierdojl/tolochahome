import { create } from "zustand";

/**
 * Aviso de la aplicación para errores que pueden llegar cuando el componente que
 * pidió la operación ya no está montado. Lo pinta `AvisoGlobal`.
 */
export const useAvisosStore = create<{
  aviso: string | null;
  avisar: (aviso: string) => void;
  cerrar: () => void;
}>()((set) => ({
  aviso: null,
  avisar: (aviso) => set({ aviso }),
  cerrar: () => set({ aviso: null }),
}));
