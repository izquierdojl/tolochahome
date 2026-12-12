import { useEffect, useState } from "react";
import { esApiError } from "../lib/api.js";
import { OPCIONES_INTERVALO, textoIntervalo } from "../lib/feeds.js";
import {
  useAjustesFeeds,
  useBorrarFeed,
  useCrearFeed,
  useFeedsResumen,
} from "../hooks/useFeeds.js";
import { IconoPapelera } from "./Iconos.js";
import { BotonIcono } from "./ui/BotonIcono.js";
import { Boton } from "./ui/Boton.js";
import { Campo, Selector } from "./ui/Campo.js";
import { Alerta } from "./ui/Alerta.js";
import { CLASE_TARJETA } from "./ui/Tarjeta.js";

export function GestionFeeds() {
  const feeds = useFeedsResumen();
  const crear = useCrearFeed();
  const borrar = useBorrarFeed();
  const ajustes = useAjustesFeeds();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [intervalo, setIntervalo] = useState(30);
  const intervaloGuardado = feeds.data?.ajustes.intervaloMin;

  useEffect(() => {
    if (intervaloGuardado !== undefined) setIntervalo(intervaloGuardado);
  }, [intervaloGuardado]);

  async function anadir(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAviso(null);
    if (!url.trim()) return;
    try {
      const res = await crear.mutateAsync(url.trim());
      setAviso(`Canal añadido: ${res.feed.titulo}`);
      setUrl("");
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo añadir el canal");
    }
  }

  async function eliminar(id: string, titulo: string) {
    setError(null);
    setAviso(null);
    try {
      await borrar.mutateAsync(id);
      setAviso(`Canal eliminado: ${titulo}`);
    } catch (err) {
      setError(esApiError(err) ? err.mensaje : "No se pudo borrar el canal");
    }
  }

  async function cambiarIntervalo(valor: number) {
    const anterior = intervalo;
    setIntervalo(valor);
    setError(null);
    setAviso(null);
    try {
      await ajustes.mutateAsync(valor);
    } catch (err) {
      setIntervalo(anterior);
      setError(esApiError(err) ? err.mensaje : "No se pudo cambiar el intervalo");
    }
  }

  const lista = feeds.data?.feeds ?? [];

  return (
    <section className={`space-y-3 ${CLASE_TARJETA}`}>
      <h2 className="font-bold">Feeds</h2>
      <p className="text-sm text-muted">
        Añade canales RSS/Atom por la URL del feed o por la URL del sitio; si es una
        página, se buscará el feed automáticamente.
      </p>
      <form onSubmit={anadir} className="flex flex-wrap items-center gap-2">
        <Campo
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://ejemplo.com/feed"
          aria-label="URL del feed"
          className="min-w-48 flex-1"
        />
        <Boton type="submit" disabled={crear.isPending || !url.trim()}>
          {crear.isPending ? "Añadiendo…" : "Añadir"}
        </Boton>
      </form>
      {aviso && (
        <p role="status" className="text-sm text-brand">
          {aviso}
        </p>
      )}
      {error && <Alerta>{error}</Alerta>}
      <label className="block text-sm text-soft">
        Actualización automática
        <Selector
          value={intervalo}
          onChange={(e) => cambiarIntervalo(Number(e.target.value))}
          disabled={ajustes.isPending || feeds.isPending}
          className="mt-1 w-full"
        >
          {!OPCIONES_INTERVALO.some((opcion) => opcion.valor === intervalo) && (
            <option value={intervalo}>{textoIntervalo(intervalo)}</option>
          )}
          {OPCIONES_INTERVALO.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </Selector>
      </label>
      {feeds.isPending && <p className="text-sm text-muted">Cargando canales…</p>}
      {feeds.isError && (
        <Alerta>
          {esApiError(feeds.error) ? feeds.error.mensaje : "No se pudieron cargar los canales."}
        </Alerta>
      )}
      {!feeds.isPending && !feeds.isError && lista.length === 0 && (
        <p className="text-sm text-muted">Aún no sigues ningún canal.</p>
      )}
      {lista.length > 0 && (
        <ul className="space-y-2">
          {lista.map((feed) => (
            <li
              key={feed.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-1"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{feed.titulo}</span>
                <span className="block truncate text-xs text-muted" title={feed.url}>
                  {feed.url}
                </span>
                {feed.error && (
                  <span className="block text-xs text-danger-text">Error: {feed.error}</span>
                )}
              </span>
              <BotonIcono
                onClick={() => eliminar(feed.id, feed.titulo)}
                disabled={borrar.isPending}
                title={`Borrar ${feed.titulo}`}
                aria-label={`Borrar ${feed.titulo}`}
              >
                <IconoPapelera />
              </BotonIcono>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
