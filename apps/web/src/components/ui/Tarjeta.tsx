import type { ComponentProps } from "react";

/** Clases del contenedor de sección: fondo elevado sutil, borde fino y radio amplio. */
export const CLASE_TARJETA = "rounded-xl border border-line bg-surface-raised/60 p-4 shadow-sm";

export function Tarjeta({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`${CLASE_TARJETA} ${className}`} {...props} />;
}
