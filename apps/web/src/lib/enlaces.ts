import { useRegistrarVisita, type Favorito } from "../hooks/useBookmarks.js";
import type { Apertura } from "../components/MosaicoFavorito.js";

/** Normaliza una dirección escrita a mano: admite que falte el esquema (`https://`). */
export function normalizarUrlEnlace(
  valor: string,
  { admitirHostSimple = false }: { admitirHostSimple?: boolean } = {},
): string {
  const entrada = valor.trim();
  if (!entrada) throw new Error("Introduce una URL.");

  const tieneEsquemaWeb = /^https?:\/\//i.test(entrada);
  const esquemaNoWeb = /^[a-z][a-z\d+.-]*:(?!\d+(?:\/|$))/i.test(entrada);
  const normalizada = tieneEsquemaWeb || esquemaNoWeb ? entrada : `https://${entrada}`;

  let url: URL;
  try {
    url = new URL(normalizada);
  } catch {
    throw new Error("La URL no es válida.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("La URL debe usar http o https.");
  }
  const hostValido =
    url.hostname.includes(".") ||
    url.hostname.toLowerCase() === "localhost" ||
    /^\[[\da-f:.]+\]$/i.test(url.hostname) ||
    /^\d+(?:\.\d+){3}$/.test(url.hostname);
  // Como en Gestión, con esquema explícito puede admitirse un host sin punto (`http://nas`).
  if (!hostValido && !(admitirHostSimple && tieneEsquemaWeb)) throw new Error("Introduce un dominio válido, como ejemplo.com.");
  return url.toString();
}

/** Abre un favorito en la pestaña indicada y registra la visita. */
export function useAbrirFavorito() {
  const { mutate } = useRegistrarVisita();
  return (favorito: Favorito, apertura: Apertura) => {
    mutate(favorito.id);
    window.open(favorito.url, apertura === "nueva" ? "_blank" : "_self", "noopener");
  };
}
