import type { ComponentProps } from "react";

/** Clases comunes de campos y desplegables: 44 px, radio y foco con borde de marca. */
export const CLASE_CAMPO =
  "min-h-[44px] rounded-lg border border-line bg-surface px-3 text-sm text-foreground transition-colors placeholder:text-muted hover:border-line-strong focus:border-brand disabled:opacity-50";

export function Campo({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${CLASE_CAMPO} ${className}`} {...props} />;
}

export function Selector({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${CLASE_CAMPO} ${className}`} {...props} />;
}
