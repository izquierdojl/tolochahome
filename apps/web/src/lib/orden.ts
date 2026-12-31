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
