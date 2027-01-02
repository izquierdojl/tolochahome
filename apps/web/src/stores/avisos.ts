import { create } from "zustand";

/** Cada origen tiene su aviso: cerrar o sustituir uno no toca el de los demás. */
export type OrigenAviso = "orden" | "borrado";

/**
 * Avisos de la aplicación para errores que pueden llegar cuando el componente que
 * pidió la operación ya no está montado. Los pinta `AvisoGlobal`.
 */
export const useAvisosStore = create<{
  avisos: Partial<Record<OrigenAviso, string>>;
  avisar: (origen: OrigenAviso, texto: string) => void;
  cerrar: (origen: OrigenAviso) => void;
  vaciar: () => void;
}>()((set) => ({
  avisos: {},
  avisar: (origen, texto) => set((s) => ({ avisos: { ...s.avisos, [origen]: texto } })),
  cerrar: (origen) =>
    set((s) => {
      const avisos = { ...s.avisos };
      delete avisos[origen];
      return { avisos };
    }),
  vaciar: () => set({ avisos: {} }),
}));
