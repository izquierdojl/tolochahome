import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Estado de un panel emergente anclado a un botón: se cierra con Escape
 * (devolviendo el foco al botón) y con un clic fuera del panel y del botón.
 */
export function usePopover<B extends HTMLElement = HTMLButtonElement>() {
  const [abierto, setAbierto] = useState(false);
  const refBoton = useRef<B>(null);
  const refPanel = useRef<HTMLDivElement>(null);

  const cerrar = useCallback((devolverFoco = false) => {
    setAbierto(false);
    if (devolverFoco) refBoton.current?.focus();
  }, []);

  useEffect(() => {
    if (!abierto) return;
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") cerrar(true);
    }
    function fuera(e: MouseEvent) {
      const objetivo = e.target as Node;
      if (!refPanel.current?.contains(objetivo) && !refBoton.current?.contains(objetivo)) {
        cerrar(false);
      }
    }
    document.addEventListener("keydown", tecla);
    document.addEventListener("mousedown", fuera);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("mousedown", fuera);
    };
  }, [abierto, cerrar]);

  return { abierto, setAbierto, cerrar, refBoton, refPanel };
}
