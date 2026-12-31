import { useAvisosStore, type OrigenAviso } from "../stores/avisos.js";
import { IconoX } from "./Iconos.js";
import { Alerta } from "./ui/Alerta.js";
import { BotonIcono } from "./ui/BotonIcono.js";

/** Avisos fijos al pie, visibles en cualquier página hasta que se cierran. */
export function AvisoGlobal() {
  const avisos = useAvisosStore((s) => s.avisos);
  const cerrar = useAvisosStore((s) => s.cerrar);
  const lista = Object.entries(avisos) as [OrigenAviso, string][];
  if (lista.length === 0) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-sm flex-col gap-2">
      {lista.map(([origen, texto]) => (
        <div
          key={origen}
          className="aparecer flex items-center gap-2 rounded-xl border border-line bg-surface-raised py-1 pl-3 pr-1 shadow-md"
        >
          <Alerta className="flex-1">{texto}</Alerta>
          <BotonIcono onClick={() => cerrar(origen)} title="Cerrar aviso" aria-label="Cerrar aviso">
            <IconoX />
          </BotonIcono>
        </div>
      ))}
    </div>
  );
}
