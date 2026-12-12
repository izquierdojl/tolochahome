/** Número de tonos de la paleta de monogramas (`--mono-0` … `--mono-7` en index.css). */
export const TONOS_MONOGRAMA = 8;

/**
 * Tono estable (0–7) para el monograma de un dominio: hash FNV-1a de 32 bits
 * sobre el dominio en minúsculas y sin `www.`. Es puro y determinista, así que
 * el mismo sitio tiene el mismo tono en cualquier sesión o navegador.
 */
export function tonoDe(dominio: string): number {
  const clave = dominio.trim().toLowerCase().replace(/^www\./, "");
  let hash = 0x811c9dc5;
  for (let i = 0; i < clave.length; i++) {
    hash ^= clave.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash % TONOS_MONOGRAMA;
}
