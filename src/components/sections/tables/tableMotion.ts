/**
 * Tiempos y curva compartidos por las animaciones de las tablas.
 * Mantener sincronizados los timers de estado con las duraciones de Motion:
 * si cambia una duración, los timers derivados se recalculan solos.
 */
export const TABLE_MOTION = {
  ease: [0.22, 1, 0.36, 1] as const,
  /** s: giro de la tabla al entrar al armado (0° -> 90°) y morph compartido. */
  openBoardS: 0.55,
  /** s: giro de la tabla al volver del armado (90° -> 0°) y morph compartido. */
  cancelMorphS: 0.55,
  /** s: salida de la UI del armado al cancelar (la tabla queda visible). */
  cancelExitS: 0.15,
  /** s: giro de la tabla al confirmar antes de volar al carrito (90° -> 0°). */
  confirmTurnS: 0.3,
  /** s: retraso de entrada de las tablas vecinas al volver. */
  neighborEnterDelayS: 0.05,
  /** s: retraso de entrada del encabezado al volver. */
  headerReturnDelayS: 0.08,
} as const;

export const TABLE_TIMERS = {
  /** ms: encabezado y vecinas salen antes de montar el armado. */
  openDelayMs: 280,
  /** ms: la UI del armado se desvanece antes de volver al carrusel. */
  cancelExitMs: Math.round(TABLE_MOTION.cancelExitS * 1000),
  /** ms: se mantiene `returnMode="cancel"` (morph + margen de seguridad). */
  cancelReturnMs: Math.round(TABLE_MOTION.cancelMorphS * 1000) + 150,
  /** ms: se mantiene `returnMode="added"` tras volar al carrito. */
  addedReturnMs: 450,
} as const;
