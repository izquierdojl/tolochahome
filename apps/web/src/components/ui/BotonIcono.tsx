import type { ComponentProps } from "react";

export type TonoIcono = "neutro" | "suave" | "marca";

const TONOS: Record<TonoIcono, string> = {
  neutro: "text-muted hover:text-foreground",
  suave: "text-soft hover:text-foreground",
  marca: "text-brand",
};

/** Clases comunes de un control de icono: objetivo de 44 px, hover sutil y deshabilitado. */
const BASE =
  "inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-lg transition-colors hover:bg-surface-soft disabled:pointer-events-none disabled:opacity-40";

/** Clases de un enlace de icono (`NavLink`) con estado activo visible. */
export function claseIcono(activo: boolean, tono: TonoIcono = "neutro"): string {
  return `${BASE} ${activo ? "bg-surface-soft text-brand" : TONOS[tono]}`;
}

/** Botón de solo icono. `aria-label` es obligatorio; `title` lo repite si no se indica. */
export function BotonIcono({
  tono = "neutro",
  className = "",
  type = "button",
  title,
  ...props
}: ComponentProps<"button"> & { "aria-label": string; tono?: TonoIcono }) {
  return (
    <button
      type={type}
      title={title ?? props["aria-label"]}
      className={`${BASE} ${TONOS[tono]} ${className}`}
      {...props}
    />
  );
}
