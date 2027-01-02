import { useEffect, useState } from "react";
import type { Favorito } from "../hooks/useBookmarks.js";
import { useAuthStore } from "../stores/auth.js";
import { tonoDe } from "../lib/monograma.js";

export function dominioDe(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/** Inicial de respaldo cuando ni la imagen ni el favicon cargan. */
function inicial(titulo: string): string {
  const letra = titulo.trim().charAt(0);
  return letra ? letra.toUpperCase() : "?";
}

/**
 * Las imágenes privadas no pueden ir en `<img src>` (llevarían sin Bearer):
 * se descargan con el token y se muestran como object URL.
 */
function useImagenPrivada(nombre: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!nombre) {
      setUrl(null);
      return;
    }
    let viva = true;
    let objeto: string | null = null;
    const token = useAuthStore.getState().accessToken;
    fetch(`/api/v1/imagenes/${nombre}`, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (viva && blob) {
          objeto = URL.createObjectURL(blob);
          setUrl(objeto);
        }
      })
      .catch(() => undefined);
    return () => {
      viva = false;
      if (objeto) URL.revokeObjectURL(objeto);
    };
  }, [nombre]);
  return url;
}

export type VarianteImagen = "mosaico" | "fila";

/** Clases por contexto: el mosaico rellena su área de imagen y la fila su miniatura. */
const CLASES: Record<VarianteImagen, { propia: string; favicon: string; inicial: string }> = {
  mosaico: {
    propia: "h-full w-full object-cover",
    favicon: "h-8 w-8 object-contain",
    inicial: "text-2xl font-semibold",
  },
  fila: {
    propia: "h-full w-full object-cover",
    favicon: "h-full w-full object-contain p-1",
    inicial: "text-sm font-semibold",
  },
};

/**
 * Imagen de un favorito: imagen propia, favicon del sitio o monograma de respaldo
 * (inicial sobre un tono estable derivado del dominio). Rellena su contenedor.
 */
export function ImagenFavorito({
  favorito,
  variante,
  faviconPequeno = false,
}: {
  favorito: Favorito;
  variante: VarianteImagen;
  /** Favicon a 24 px en lugar de 32 px (mosaicos diminutos). */
  faviconPequeno?: boolean;
}) {
  const [sinFavicon, setSinFavicon] = useState(false);
  const imagenPropia = useImagenPrivada(favorito.imagen);
  const dominio = dominioDe(favorito.url);
  const clases = CLASES[variante];

  if (imagenPropia) {
    return (
      <img src={imagenPropia} alt="" loading="lazy" draggable={false} className={clases.propia} />
    );
  }
  if (!sinFavicon) {
    return (
      <img
        src={`https://${dominio}/favicon.ico`}
        alt=""
        loading="lazy"
        draggable={false}
        width={32}
        height={32}
        className={variante === "mosaico" && faviconPequeno ? "h-6 w-6 object-contain" : clases.favicon}
        onError={() => setSinFavicon(true)}
      />
    );
  }
  const tono = tonoDe(dominio);
  return (
    <span
      aria-hidden
      className={`flex h-full w-full items-center justify-center ${clases.inicial}`}
      style={{ backgroundColor: `var(--mono-${tono})`, color: "var(--mono-fg)" }}
    >
      {inicial(favorito.titulo)}
    </span>
  );
}
