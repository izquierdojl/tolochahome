/** Tema claro/oscuro: `auto` sigue a `prefers-color-scheme`. */

export type Tema = "auto" | "light" | "dark";
const CLAVE = "tolochahome-tema";

/** Color de la barra del navegador por tema (superficie de cada tema). */
const COLOR_BARRA = { dark: "#08100b", light: "#eef3ef" } as const;

export function leerTema(): Tema {
  const guardado = localStorage.getItem(CLAVE);
  return guardado === "light" || guardado === "dark" ? guardado : "auto";
}

/**
 * `index.html` declara dos `theme-color` con `media` (cubre `auto` sin JS).
 * Con un tema fijado, ambas metas toman su color; en `auto` vuelven al de su media.
 */
function aplicarColorBarra(tema: Tema): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const media = meta.getAttribute("media") ?? "";
    const delSistema = media.includes("light") ? COLOR_BARRA.light : COLOR_BARRA.dark;
    meta.content = tema === "auto" ? delSistema : COLOR_BARRA[tema];
  });
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.dataset.theme = tema;
  localStorage.setItem(CLAVE, tema);
  aplicarColorBarra(tema);
}

export function temaInicial(): Tema {
  const tema = leerTema();
  document.documentElement.dataset.theme = tema;
  aplicarColorBarra(tema);
  return tema;
}
