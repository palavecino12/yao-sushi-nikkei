"use client";

import { MotionConfig } from "motion/react";

/**
 * Configuración global de Motion. `reducedMotion="user"` apaga los
 * movimientos (desplazamientos, escalas) de todas las animaciones cuando el
 * sistema de la persona tiene activado "reducir movimiento".
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
