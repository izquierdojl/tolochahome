import type { ComponentProps } from "react";

/** Mensaje de error accesible (`role="alert"`) con el color semántico de peligro. */
export function Alerta({ className = "", ...props }: ComponentProps<"p">) {
  return <p role="alert" className={`text-sm text-danger-text ${className}`} {...props} />;
}
