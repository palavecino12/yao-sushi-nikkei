/**
 * Cuentas compartidas por los carruseles. `positions` son los `scrollLeft` que
 * centran cada tarjeta, ya medidos, en orden creciente.
 */

/** Tarjeta cuya posición está más cerca de `x`. */
export function nearestIndex(positions: readonly number[], x: number) {
  let best = 0;
  for (let i = 1; i < positions.length; i++) {
    if (Math.abs(x - positions[i]) < Math.abs(x - positions[best])) best = i;
  }
  return best;
}

/** Índice continuo (1.5 = a mitad de camino entre la segunda y la tercera). */
export function fractionalIndex(positions: readonly number[], x: number) {
  if (positions.length === 0 || x <= positions[0]) return 0;
  for (let i = 0; i < positions.length - 1; i++) {
    if (x <= positions[i + 1]) {
      const span = positions[i + 1] - positions[i];
      return span === 0 ? i : i + (x - positions[i]) / span;
    }
  }
  return positions.length - 1;
}

/** Tarjeta a la que lleva una tecla (← → Inicio Fin), o `undefined` si no es de navegación. */
export function keyTarget(key: string, index: number, total: number) {
  if (key === "ArrowLeft") return index - 1;
  if (key === "ArrowRight") return index + 1;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return undefined;
}
