import { useAvisosStore } from "../stores/avisos.js";
import { IconoX } from "./Iconos.js";
import { Alerta } from "./ui/Alerta.js";
import { BotonIcono } from "./ui/BotonIcono.js";

/** Aviso fijo al pie, visible en cualquier página hasta que se cierra. */
export function AvisoGlobal() {
  const aviso = useAvisosStore((s) => s.aviso);
  const cerrar = useAvisosStore((s) => s.cerrar);
  if (!aviso) return null;
  return (
    <div className="aparecer fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-sm items-center gap-2 rounded-xl border border-line bg-surface-raised py-1 pl-3 pr-1 shadow-md">
      <Alerta className="flex-1">{aviso}</Alerta>
      <BotonIcono onClick={cerrar} title="Cerrar aviso" aria-label="Cerrar aviso">
        <IconoX />
      </BotonIcono>
    </div>
  );
}
