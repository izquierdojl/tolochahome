import type { ComponentProps } from "react";

export type VarianteBoton = "primario" | "secundario" | "peligro";

const VARIANTES: Record<VarianteBoton, string> = {
  primario: "bg-brand font-semibold text-pine-950 hover:brightness-110",
  secundario: "border border-line text-soft hover:bg-surface-soft hover:text-foreground",
  peligro: "border border-danger/40 text-danger-text hover:bg-danger/10",
};

/** Clases de botón con texto (también para enlaces con aspecto de botón). */
export function claseBoton(variante: VarianteBoton = "secundario"): string {
  return `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm transition disabled:pointer-events-none disabled:opacity-50 ${VARIANTES[variante]}`;
}

export function Boton({
  variante = "secundario",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variante?: VarianteBoton }) {
  return <button type={type} className={`${claseBoton(variante)} ${className}`} {...props} />;
}
