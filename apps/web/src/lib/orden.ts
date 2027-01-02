/** Copia de `lista` con el elemento `id` en la posición `destino` y el `orden` renumerado. */
export function moverEnLista<T extends { id: string; orden: number }>(
  lista: T[],
  id: string,
  destino: number,
): T[] {
  const origen = lista.findIndex((e) => e.id === id);
  if (origen < 0) return lista;
  const copia = [...lista];
  const [elemento] = copia.splice(origen, 1);
  copia.splice(destino, 0, elemento);
  return copia.map((e, orden) => ({ ...e, orden }));
}

/** Copia de `lista` en el orden de `referencia`; lo que no figure en ella queda al final. */
export function ordenarComo<T extends { id: string; orden: number }>(
  lista: T[],
  referencia: { id: string }[],
): T[] {
  const puestos = new Map(referencia.map((e, i) => [e.id, i]));
  const puesto = (e: T) => puestos.get(e.id) ?? referencia.length;
  return [...lista].sort((a, b) => puesto(a) - puesto(b)).map((e, orden) => ({ ...e, orden }));
}
