import { useState } from "react";
import { esApiError } from "../lib/api.js";
import {
  useBorrarMotor,
  useCrearMotor,
  useEditarMotor,
  useMotores,
  type DatosMotor,
  type Motor,
} from "../hooks/useBusqueda.js";
import {
  IconoBajar,
  IconoEstrella,
  IconoGuardar,
  IconoLapiz,
  IconoMas,
  IconoPapelera,
  IconoSubir,
  IconoX,
} from "../components/Iconos.js";
import { BotonIcono } from "./ui/BotonIcono.js";
import { Campo } from "./ui/Campo.js";
import { Alerta } from "./ui/Alerta.js";
import { CLASE_TARJETA } from "./ui/Tarjeta.js";

function FormularioMotor({
  inicial,
  onHecho,
}: {
  inicial?: Motor;
  onHecho: () => void;
}) {
  const crear = useCrearMotor();
  const editar = useEditarMotor();
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [alias, setAlias] = useState(inicial?.alias ?? "");
  const [plantilla, setPlantilla] = useState(inicial?.urlTemplate ?? "");
  const [sugerencias, setSugerencias] = useState(inicial?.sugerenciasUrl ?? "");
  const [defecto, setDefecto] = useState(inicial?.porDefecto ?? false);
  const [error, setError] = useState<string | null>(null);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const datos: DatosMotor = {
      nombre,
      alias,
      urlTemplate: plantilla,
      sugerenciasUrl: sugerencias.trim() === "" ? null : sugerencias.trim(),
      porDefecto: defecto,
    };
    try {
      if (inicial) await editar.mutateAsync({ id: inicial.id, ...datos });
      else await crear.mutateAsync(datos);
      onHecho();
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo guardar");
    }
  }

  return (
    <form onSubmit={guardar} className="flex flex-wrap items-center gap-2">
      <Campo
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        placeholder="Nombre"
        maxLength={60}
        required
        aria-label="Nombre del buscador"
        className="min-w-28 flex-1"
      />
      <Campo
        value={alias}
        onChange={(e) => setAlias(e.target.value)}
        placeholder="alias"
        maxLength={12}
        required
        aria-label="Alias (atajo)"
        className="w-24"
      />
      <Campo
        value={plantilla}
        onChange={(e) => setPlantilla(e.target.value)}
        placeholder="https://…?q={q}"
        required
        inputMode="url"
        aria-label="Plantilla con {q}"
        className="min-w-40 flex-1"
      />
      <Campo
        value={sugerencias}
        onChange={(e) => setSugerencias(e.target.value)}
        placeholder="Sugerencias (opcional)"
        aria-label="URL de sugerencias con {q} (opcional)"
        className="min-w-40 flex-1"
      />
      <label className="flex min-h-[44px] items-center gap-1 text-sm text-soft">
        <input type="checkbox" checked={defecto} onChange={(e) => setDefecto(e.target.checked)} />
        Por defecto
      </label>
      <BotonIcono type="submit" aria-label={inicial ? "Guardar" : "Añadir"} tono="marca">
        {inicial ? <IconoGuardar /> : <IconoMas />}
      </BotonIcono>
      <BotonIcono onClick={onHecho} aria-label="Cancelar">
        <IconoX />
      </BotonIcono>
      {error && <Alerta className="w-full">{error}</Alerta>}
    </form>
  );
}

/** Gestión de buscadores dentro de `/gestion`. */
export function GestionMotores() {
  const motores = useMotores();
  const editar = useEditarMotor();
  const borrar = useBorrarMotor();
  const [editando, setEditando] = useState<string | null>(null);
  const [aniadiendo, setAniadiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmarBorrado(m: Motor) {
    if (!window.confirm(`¿Borrar el buscador «${m.nombre}»?`)) return;
    setError(null);
    try {
      await borrar.mutateAsync(m.id);
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo borrar");
    }
  }

  return (
    <section aria-label="Buscadores" className={`space-y-3 ${CLASE_TARJETA}`}>
      <h2 className="text-lg font-bold">Buscadores</h2>
      <p className="text-sm text-muted">
        Usa el alias + espacio al inicio (`g …`, `w …`) para buscar con otro motor sin cambiar el activo.
      </p>
      {error && <Alerta>{error}</Alerta>}
      <ul className="space-y-2">
        {motores.data?.map((m, i, lista) => (
          <li key={m.id} className="flex min-h-[44px] items-center gap-1 rounded-lg border border-line px-2 py-1">
            <span
              aria-hidden
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-soft text-sm font-bold text-soft"
            >
              {m.nombre.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <span className="flex-1 truncate text-sm">
              <strong>{m.nombre}</strong> <span className="text-muted">({m.alias})</span>
              {m.porDefecto && <span className="ml-1 text-xs text-brand">● por defecto</span>}
            </span>
            {editando === m.id ? null : (
              <>
                <BotonIcono
                  disabled={i === 0}
                  onClick={() => editar.mutate({ id: m.id, orden: m.orden - 1 })}
                  title="Subir"
                  aria-label={`Subir ${m.nombre}`}
                  tono="suave"
                >
                  <IconoSubir />
                </BotonIcono>
                <BotonIcono
                  disabled={i === lista.length - 1}
                  onClick={() => editar.mutate({ id: m.id, orden: m.orden + 1 })}
                  title="Bajar"
                  aria-label={`Bajar ${m.nombre}`}
                  tono="suave"
                >
                  <IconoBajar />
                </BotonIcono>
                {!m.porDefecto && (
                  <BotonIcono
                    onClick={() => editar.mutate({ id: m.id, porDefecto: true })}
                    title="Marcar por defecto"
                    aria-label={`Marcar ${m.nombre} por defecto`}
                  >
                    <IconoEstrella />
                  </BotonIcono>
                )}
                <BotonIcono
                  onClick={() => setEditando(m.id)}
                  title={`Editar ${m.nombre}`}
                  aria-label={`Editar ${m.nombre}`}
                  tono="suave"
                >
                  <IconoLapiz />
                </BotonIcono>
                <BotonIcono
                  onClick={() => confirmarBorrado(m)}
                  title={`Borrar ${m.nombre}`}
                  aria-label={`Borrar ${m.nombre}`}
                >
                  <IconoPapelera />
                </BotonIcono>
              </>
            )}
          </li>
        ))}
      </ul>
      {editando && (
        <FormularioMotor
          inicial={motores.data?.find((m) => m.id === editando)}
          onHecho={() => setEditando(null)}
        />
      )}
      {aniadiendo ? (
        <FormularioMotor onHecho={() => setAniadiendo(false)} />
      ) : (
        !editando && (
          <button
            type="button"
            onClick={() => setAniadiendo(true)}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-sm text-brand transition-colors hover:bg-surface-soft"
          >
            <IconoMas /> Añadir buscador
          </button>
        )
      )}
    </section>
  );
}
