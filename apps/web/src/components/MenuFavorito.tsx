import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface OpcionMenu {
  etiqueta: string;
  onElegir: () => void;
  peligro?: boolean;
}

/** Margen mínimo (px) entre el menú y los bordes de la pantalla. */
const MARGEN = 8;

const detener = (e: React.SyntheticEvent) => e.stopPropagation();

/**
 * Menú de acciones de un enlace, junto al punto (`x`, `y`). El fondo transparente
 * recibe los toques de fuera, así que cerrarlo nunca abre el enlace de debajo.
 */
export function MenuFavorito({
  titulo,
  x,
  y,
  opciones,
  onCerrar,
}: {
  titulo: string;
  x: number;
  y: number;
  opciones: OpcionMenu[];
  onCerrar: () => void;
}) {
  const menu = useRef<HTMLDivElement>(null);
  const [posicion, setPosicion] = useState({ left: MARGEN, top: MARGEN });
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useLayoutEffect(() => {
    const el = menu.current;
    if (!el) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const ajustar = (punto: number, tamano: number, total: number) =>
      Math.max(MARGEN, Math.min(punto, total - tamano - MARGEN));
    setPosicion({
      left: ajustar(x, el.offsetWidth, clientWidth),
      top: ajustar(y, el.offsetHeight, clientHeight),
    });
    el.querySelector("button")?.focus({ preventScroll: true });
  }, [x, y]);

  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      const botones = Array.from(menu.current?.querySelectorAll("button") ?? []);
      const actual = botones.indexOf(document.activeElement as HTMLButtonElement);
      let destino: number;
      if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        cerrar.current();
        return;
      } else if (e.key === "ArrowDown") destino = actual + 1;
      else if (e.key === "ArrowUp") destino = actual < 0 ? -1 : actual - 1;
      else if (e.key === "Home") destino = 0;
      else if (e.key === "End") destino = -1;
      else return;
      e.preventDefault();
      botones.at(destino % botones.length)?.focus();
    }
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, []);

  return createPortal(
    // Los eventos de un portal suben por el árbol de React: sin detenerlos,
    // un gesto sobre el menú cambiaría de grupo en la disposición «Barra».
    <div
      className="fixed inset-0 z-50"
      onClick={(e) => {
        e.stopPropagation();
        onCerrar();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        if (e.target === e.currentTarget) onCerrar();
      }}
      onTouchStart={detener}
      onTouchMove={detener}
      onTouchEnd={detener}
      onMouseDown={detener}
    >
      <div
        ref={menu}
        role="menu"
        aria-label={`Acciones de ${titulo}`}
        onClick={detener}
        style={posicion}
        className="aparecer fixed w-56 select-none rounded-xl border border-line bg-surface-raised p-1 shadow-md"
      >
        {opciones.map((o) => (
          <button
            key={o.etiqueta}
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={o.onElegir}
            className={`flex min-h-[44px] w-full items-center rounded-lg px-3 text-left text-sm hover:bg-surface-soft focus:bg-surface-soft ${o.peligro ? "text-danger-text" : "text-foreground"}`}
          >
            {o.etiqueta}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
