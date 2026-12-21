"use client";

import { motion } from "motion/react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Segundos de espera antes de arrancar. */
  delay?: number;
};

/**
 * Hace que su contenido entre (sube y aparece) la primera vez que se ve en pantalla.
 * Es Client Component porque Motion necesita el navegador para saber cuándo entra en vista.
 * Con "reducir movimiento" activado, `MotionProvider` deja solo el fundido de opacidad.
 */
export function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
