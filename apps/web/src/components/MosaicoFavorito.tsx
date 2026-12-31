import { useState } from "react";
import type { Favorito } from "../hooks/useBookmarks.js";
import { useAbrirFavorito } from "../lib/enlaces.js";
import { ImagenFavorito, dominioDe } from "./ImagenFavorito.js";

export type Apertura = "misma" | "nueva";
const CLAVE_APERTURA = "tolochahome-apertura";

export function leerApertura(): Apertura {
  return localStorage.getItem(CLAVE_APERTURA) === "misma" ? "misma" : "nueva";
}

export type TamanoEnlace = "xxs" | "xs" | "s" | "m" | "l" | "xl";
const CLAVE_TAMANO = "tolochahome-tamano-enlaces";

export type ModoEnlace = "carpetas" | "listas";
const CLAVE_MODO = "tolochahome-modo-enlaces";

export function leerModo(): ModoEnlace {
  return localStorage.getItem(CLAVE_MODO) === "listas" ? "listas" : "carpetas";
}

export function guardarModo(v: ModoEnlace): void {
  localStorage.setItem(CLAVE_MODO, v);
}

export type DisposicionGrupos = "secciones" | "barra";
const CLAVE_DISPOSICION = "tolochahome-disposicion-grupos";

export function leerDisposicion(): DisposicionGrupos {
  return localStorage.getItem(CLAVE_DISPOSICION) === "barra" ? "barra" : "secciones";
}

export function guardarDisposicion(v: DisposicionGrupos): void {
  localStorage.setItem(CLAVE_DISPOSICION, v);
}

export const TAMANOS_ENLACE: { valor: TamanoEnlace; etiqueta: string }[] = [
  { valor: "xxs", etiqueta: "Diminuto" },
  { valor: "xs", etiqueta: "Muy pequeño" },
  { valor: "s", etiqueta: "Pequeño" },
  { valor: "m", etiqueta: "Mediano" },
  { valor: "l", etiqueta: "Grande" },
  { valor: "xl", etiqueta: "Muy grande" },
];

export function leerTamano(): TamanoEnlace {
  const v = localStorage.getItem(CLAVE_TAMANO);
  return v === "xxs" || v === "xs" || v === "s" || v === "m" || v === "l" || v === "xl" ? v : "m";
}

export function guardarTamano(v: TamanoEnlace): void {
  localStorage.setItem(CLAVE_TAMANO, v);
}

/** Ancho mínimo de columna de la rejilla por nivel (`m` = tamaño por defecto). */
const ANCHO_COLUMNA: Record<TamanoEnlace, string> = {
  xxs: "4rem",
  xs: "5rem",
  s: "6rem",
  m: "7rem",
  l: "8rem",
  xl: "9rem",
};

/** Rejilla de mosaicos: columnas iguales que llenan el ancho, con `--tile` como mínimo. */
export const CLASE_REJILLA =
  "grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(var(--tile),1fr))]";

/** Estilo que fija `--tile` en el contenedor de la rejilla según el tamaño elegido. */
export function estiloRejilla(tamano: TamanoEnlace): React.CSSProperties {
  return { "--tile": ANCHO_COLUMNA[tamano] } as React.CSSProperties;
}

import { IconoLapiz, IconoPapelera } from "./Iconos.js";
import { BotonIcono } from "./ui/BotonIcono.js";

export function MosaicoFavorito({
  favorito,
  apertura,
  onEditar,
  onBorrar,
  soloLectura = false,
  propsEnlace,
}: {
  favorito: Favorito;
  apertura: Apertura;
  onEditar: () => void;
  onBorrar: () => void;
  soloLectura?: boolean;
  propsEnlace?: React.AnchorHTMLAttributes<HTMLAnchorElement>;
}) {
  const abrirFavorito = useAbrirFavorito();
  const dominio = dominioDe(favorito.url);
  const [tamano] = useState<TamanoEnlace>(() => leerTamano());
  const pequeno = tamano === "xxs" || tamano === "xs";

  function abrir(e: React.MouseEvent) {
    // La gestión (editar/borrar) vive en botones propios; el mosaico abre.
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    abrirFavorito(favorito, apertura);
  }

  // En la portada se eleva al pasar el puntero; en Gestión no, para no chocar con el arrastre.
  const elevar = soloLectura
    ? "motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5"
    : "";

  return (
    <div className="min-w-0">
      <a
        {...propsEnlace}
        href={favorito.url}
        title={`${favorito.titulo} — ${dominio}`}
        onClick={abrir}
        className={`block overflow-hidden rounded-xl border border-line bg-surface-raised shadow-sm transition duration-150 hover:border-brand hover:shadow-md focus-visible:border-brand focus-visible:shadow-md ${elevar} ${propsEnlace?.className ?? ""}`}
      >
        <span className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-surface-soft">
          <ImagenFavorito favorito={favorito} variante="mosaico" faviconPequeno={pequeno} />
        </span>
        <span className={`block text-center ${pequeno ? "px-1 py-1" : "px-2 py-1.5"}`}>
          <span className="block truncate text-xs font-medium text-foreground">{favorito.titulo}</span>
          <span className="block truncate text-[11px] text-muted">{dominio}</span>
        </span>
      </a>
      {!soloLectura && (
        <div className="mt-1 flex justify-center gap-1 text-xs">
          <BotonIcono onClick={onEditar} aria-label={`Editar ${favorito.titulo}`} tono="suave">
            <IconoLapiz />
          </BotonIcono>
          <BotonIcono onClick={onBorrar} aria-label={`Borrar ${favorito.titulo}`}>
            <IconoPapelera />
          </BotonIcono>
        </div>
      )}
    </div>
  );
}
