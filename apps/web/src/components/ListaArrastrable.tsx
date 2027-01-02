import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Favorito } from "../hooks/useBookmarks.js";
import type { AnclaMenu } from "../hooks/useGestosEnlace.js";
import {
  ESPERA_PULSACION_MS,
  TOLERANCIA_PULSACION,
  suprimirSiguienteClick,
} from "../lib/gestos.js";

/** Distancia (px) que separa un click de un arrastre con ratón. */
const DISTANCIA_RATON = 6;

function sinMovimiento({ delta }: DragMoveEvent | DragEndEvent): boolean {
  return Math.hypot(delta.x, delta.y) < TOLERANCIA_PULSACION;
}

function prefiereMovimientoReducido(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Envoltorio arrastrable de un enlace. Sin `attributes`: pondrían `role="button"` al enlace. */
export function EnlaceArrastrable({ id, children }: { id: string; children: React.ReactNode }) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...listeners}
      className={`min-w-0 ${isDragging ? "opacity-30" : ""}`}
    >
      {children}
    </div>
  );
}

/**
 * Arrastre de los enlaces de un grupo: con ratón al moverlos, con el dedo tras una
 * pulsación larga. Una pulsación larga que se suelta sin mover pide el menú.
 */
export function ListaArrastrable({
  favoritos,
  listas,
  copia,
  onReordenar,
  onMenu,
  onLevantar,
  children,
}: {
  favoritos: Favorito[];
  listas: boolean;
  /** Pinta la copia del enlace que sigue al puntero. */
  copia: (favorito: Favorito) => React.ReactNode;
  onReordenar: (id: string, destino: number) => void;
  onMenu: (ancla: AnclaMenu) => void;
  onLevantar?: () => void;
  children: React.ReactNode;
}) {
  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: DISTANCIA_RATON } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: ESPERA_PULSACION_MS, tolerance: TOLERANCIA_PULSACION },
    }),
  );
  const [activo, setActivo] = useState<string | null>(null);
  // Sin movimiento no hay autoscroll: junto a un borde desplazaría la página bajo el dedo.
  const [movido, setMovido] = useState(false);
  const haMovido = useRef(false);
  const arrastrado = favoritos.find((f) => f.id === activo);

  function reiniciar() {
    setActivo(null);
    setMovido(false);
    haMovido.current = false;
  }

  function empezar({ active }: DragStartEvent) {
    setActivo(String(active.id));
    onLevantar?.();
  }

  function mover(e: DragMoveEvent) {
    if (haMovido.current || sinMovimiento(e)) return;
    haMovido.current = true;
    setMovido(true);
  }

  function terminar(e: DragEndEvent) {
    const { active, over, activatorEvent } = e;
    const soltadoSinMover = !haMovido.current && sinMovimiento(e);
    reiniciar();
    suprimirSiguienteClick();
    const favorito = favoritos.find((f) => f.id === active.id);
    if (!favorito) return;
    if ("touches" in activatorEvent && soltadoSinMover) {
      const toque = (activatorEvent as TouchEvent).touches[0];
      const enlace = (activatorEvent.target as Element).closest("a");
      if (enlace && toque) onMenu({ favorito, enlace, x: toque.clientX, y: toque.clientY });
      return;
    }
    const destino = favoritos.findIndex((f) => f.id === over?.id);
    if (destino >= 0 && over?.id !== active.id) onReordenar(favorito.id, destino);
  }

  function cancelar() {
    reiniciar();
    suprimirSiguienteClick();
  }

  return (
    <DndContext
      sensors={sensores}
      collisionDetection={closestCenter}
      autoScroll={movido}
      accessibility={{
        screenReaderInstructions: { draggable: "Arrastra el enlace para cambiar su posición." },
        announcements: {
          onDragStart: () => "Enlace levantado.",
          onDragOver: () => undefined,
          onDragEnd: () => "Enlace soltado.",
          onDragCancel: () => "Arrastre cancelado.",
        },
      }}
      onDragStart={empezar}
      onDragMove={mover}
      onDragEnd={terminar}
      onDragCancel={cancelar}
    >
      <SortableContext
        items={favoritos.map((f) => f.id)}
        strategy={listas ? verticalListSortingStrategy : rectSortingStrategy}
      >
        {children}
      </SortableContext>
      {/* En `body`: el panel de «Barra» tiene `transform` y las persianas recortan. */}
      {createPortal(
        <DragOverlay dropAnimation={prefiereMovimientoReducido() ? null : undefined}>
          {arrastrado && (
            <div className="scale-105 cursor-grabbing rounded-xl bg-surface-raised shadow-md ring-2 ring-brand">
              {copia(arrastrado)}
            </div>
          )}
        </DragOverlay>,
        document.body,
      )}
    </DndContext>
  );
}
