import { useEffect, useRef, useState } from "react";
import { useEditarFavorito, type Favorito } from "../hooks/useBookmarks.js";
import { esApiError } from "../lib/api.js";
import { normalizarUrlEnlace } from "../lib/enlaces.js";
import { Alerta } from "./ui/Alerta.js";
import { Boton } from "./ui/Boton.js";
import { Campo } from "./ui/Campo.js";

export type CampoEditable = "titulo" | "url";

const CAMPOS = {
  titulo: { encabezado: "Cambiar nombre", etiqueta: "Título del favorito", maximo: 150 },
  url: { encabezado: "Cambiar enlace", etiqueta: "URL del favorito", maximo: 2000 },
};

/** Valida lo escrito con los límites de la gestión; lanza un mensaje en español. */
function validar(campo: CampoEditable, valor: string): string {
  if (campo === "url") return normalizarUrlEnlace(valor, { admitirHostSimple: true });
  const titulo = valor.trim();
  if (!titulo) throw new Error("El título es obligatorio.");
  return titulo;
}

const detener = (e: React.SyntheticEvent) => e.stopPropagation();

/** Diálogo modal de un solo campo para cambiar el nombre o el enlace de un favorito. */
export function DialogoFavorito({
  favorito,
  campo,
  onCerrar,
}: {
  favorito: Favorito;
  campo: CampoEditable;
  onCerrar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const editar = useEditarFavorito();
  const [valor, setValor] = useState(favorito[campo]);
  const [error, setError] = useState<string | null>(null);
  const { encabezado, etiqueta, maximo } = CAMPOS[campo];

  useEffect(() => {
    const el = dialogo.current;
    el?.showModal();
    el?.querySelector("input")?.select();
    return () => el?.close();
  }, []);

  /** Cierra antes de desmontar para que el navegador devuelva el foco al enlace. */
  function cerrar() {
    dialogo.current?.close();
    onCerrar();
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    let limpio: string;
    try {
      limpio = validar(campo, valor);
    } catch (err) {
      setError(err instanceof Error ? err.message : "El valor no es válido.");
      return;
    }
    try {
      await editar.mutateAsync({ id: favorito.id, [campo]: limpio });
      cerrar();
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo guardar.");
    }
  }

  return (
    <dialog
      ref={dialogo}
      aria-label={encabezado}
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      onKeyDown={detener}
      onTouchStart={detener}
      onTouchMove={detener}
      onTouchEnd={detener}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface-raised p-4 text-foreground shadow-md backdrop:bg-black/50"
    >
      <form onSubmit={guardar} noValidate className="space-y-3">
        <h2 className="text-base font-semibold">{encabezado}</h2>
        <Campo
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          aria-label={etiqueta}
          aria-invalid={Boolean(error)}
          maxLength={maximo}
          inputMode={campo === "url" ? "url" : "text"}
          className="w-full"
        />
        {error && <Alerta>{error}</Alerta>}
        <div className="flex justify-end gap-2">
          <Boton onClick={cerrar}>Cancelar</Boton>
          <Boton type="submit" variante="primario" disabled={editar.isPending}>
            Guardar
          </Boton>
        </div>
      </form>
    </dialog>
  );
}
