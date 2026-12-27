/** Número "al azar" entre 0 y 1 que siempre es el mismo para la misma semilla. */
export function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Punto de una curva de Bézier cuadrática. */
export function quadratic(a: number, control: number, b: number, t: number) {
  const inverse = 1 - t;
  return inverse * inverse * a + 2 * inverse * t * control + t * t * b;
}
