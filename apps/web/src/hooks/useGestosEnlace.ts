import { useEffect, useRef, useState } from "react";
import { ESPERA_PULSACION_MS, TOLERANCIA_PULSACION, suprimirSiguienteClick } from "../lib/gestos.js";
import type { Favorito } from "./useBookmarks.js";

/** Punto de la pantalla y enlace sobre el que se abre el menú de un favorito. */
export interface AnclaMenu {
  favorito: Favorito;
  enlace: HTMLElement;
  x: number;
  y: number;
}

/**
 * Propiedades de cada enlace de la portada: anula lo nativo (arrastre, menú y
 * callout) y abre el menú propio con clic derecho o teclado. Con `pulsacionLarga`
 * detecta además la pulsación larga (enlaces sin arrastre; en los arrastrables la
 * decide el sensor táctil de dnd-kit).
 */
export function useGestosEnlace({
  pulsacionLarga,
  onMenu,
  onLevantar,
}: {
  pulsacionLarga: boolean;
  onMenu: (ancla: AnclaMenu) => void;
  onLevantar?: () => void;
}) {
  const tocando = useRef(false);
  const pulsacion = useRef<{ x: number; y: number; temporizador: number; lograda: boolean } | null>(
    null,
  );
  const [levantado, setLevantado] = useState<string | null>(null);

  function olvidarPulsacion() {
    if (pulsacion.current) window.clearTimeout(pulsacion.current.temporizador);
    pulsacion.current = null;
    setLevantado(null);
  }

  useEffect(() => () => window.clearTimeout(pulsacion.current?.temporizador), []);

  function propsEnlace(favorito: Favorito): React.AnchorHTMLAttributes<HTMLAnchorElement> {
    return {
      draggable: false,
      onContextMenu: (e) => {
        e.preventDefault();
        // Android emite `contextmenu` durante la pulsación larga: ya la atiende el gesto táctil.
        if (tocando.current) return;
        onMenu({ favorito, enlace: e.currentTarget, x: e.clientX, y: e.clientY });
      },
      onKeyDown: (e) => {
        if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
        e.preventDefault();
        const caja = e.currentTarget.getBoundingClientRect();
        onMenu({ favorito, enlace: e.currentTarget, x: caja.left + 8, y: caja.bottom - 8 });
      },
      onPointerDown: (e) => {
        if (e.pointerType === "mouse") tocando.current = false;
      },
      onTouchStart: (e) => {
        tocando.current = true;
        olvidarPulsacion();
        if (!pulsacionLarga || e.touches.length !== 1) return;
        const { clientX: x, clientY: y } = e.touches[0];
        const actual = { x, y, lograda: false, temporizador: 0 };
        actual.temporizador = window.setTimeout(() => {
          actual.lograda = true;
          setLevantado(favorito.id);
          onLevantar?.();
        }, ESPERA_PULSACION_MS);
        pulsacion.current = actual;
      },
      onTouchMove: (e) => {
        const actual = pulsacion.current;
        if (!actual) return;
        const t = e.touches[0];
        if (Math.hypot(t.clientX - actual.x, t.clientY - actual.y) > TOLERANCIA_PULSACION) {
          olvidarPulsacion();
        }
      },
      onTouchEnd: (e) => {
        tocando.current = false;
        const actual = pulsacion.current;
        olvidarPulsacion();
        if (!actual?.lograda) return;
        e.preventDefault();
        suprimirSiguienteClick();
        onMenu({ favorito, enlace: e.currentTarget, x: actual.x, y: actual.y });
      },
      onTouchCancel: () => {
        tocando.current = false;
        olvidarPulsacion();
      },
    };
  }

  return { propsEnlace, levantado };
}
