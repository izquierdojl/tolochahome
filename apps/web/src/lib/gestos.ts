/** Umbrales comunes de los gestos sobre los enlaces de la portada. */
export const ESPERA_PULSACION_MS = 400;
export const TOLERANCIA_PULSACION = 8;

/** Ventana (ms) para neutralizar el click del gesto recién terminado. */
const SUPRESION_CLICK_MS = 300;

/**
 * Cancela el siguiente click. Escucha en `window` en fase de captura porque dnd-kit
 * detiene la propagación en `document` y el navegador seguiría el `href`.
 * Un gesto nuevo (`pointerdown`) o el paso del tiempo retiran la escucha.
 */
export function suprimirSiguienteClick(): void {
  function cancelar(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    retirar();
  }
  function retirar() {
    window.clearTimeout(caducidad);
    window.removeEventListener("click", cancelar, true);
    window.removeEventListener("pointerdown", retirar, true);
  }
  const caducidad = window.setTimeout(retirar, SUPRESION_CLICK_MS);
  window.addEventListener("click", cancelar, true);
  window.addEventListener("pointerdown", retirar, true);
}
