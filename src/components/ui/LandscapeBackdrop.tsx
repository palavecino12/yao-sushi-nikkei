import type { ReactNode } from "react";
import { Landscape } from "@/components/ui/Landscape";

type LandscapeBackdropProps = {
  /** Nubes propias de cada pantalla: se dibujan dentro de la capa de fondo, detrás del contenido. */
  children?: ReactNode;
  /** En el hero es la imagen más grande de la primera pantalla (LCP): se carga al instante. */
  eager?: boolean;
  className?: string;
};

/**
 * Fondo compartido de Inicio, Nuestro menú y Te esperamos: las pagodas asomando
 * al pie, aclaradas al 60% como en la carta impresa. La composición es la misma
 * en las tres pantallas; las nubes las pasa cada una para que no se repitan.
 */
export function LandscapeBackdrop({
  children,
  eager = false,
  className = "",
}: LandscapeBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {children}
      <div className="absolute bottom-[-8vw] left-[-22vw] w-[143vw] max-w-none opacity-60 sm:bottom-[-2vw] sm:left-1/2 sm:w-[110vw] sm:-translate-x-1/2 lg:w-[80vw]">
        <Landscape eager={eager} sizes="(min-width: 1024px) 1100px, 143vw" />
      </div>
    </div>
  );
}
