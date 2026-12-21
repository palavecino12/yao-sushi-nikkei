import type { CSSProperties } from "react";

/** Curvatura compartida por la ola y por la máscara inferior de las secciones. */
export const WAVE_VIEWBOX = "0 0 1440 60";
export const WAVE_PATH =
  "M0 0H1440V28C1320 60 1200 60 1080 34S840 6 720 32 480 62 360 36 120 4 0 32Z";

// Máscara ondulada inferior: recorta toda la sección (fondo incluido) siguiendo
// la curva de la ola. Debajo de la curva se ve lo que haya detrás (el papel).
const WAVE_MASK_SVG = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${WAVE_VIEWBOX}' preserveAspectRatio='none'><path fill='white' d='${WAVE_PATH}'/></svg>`;
const WAVE_MASK_IMAGE = `url("data:image/svg+xml,${encodeURIComponent(
  WAVE_MASK_SVG,
)}")`;

/** Alto de la ola inferior (mobile / sm) para las secciones enmascaradas. */
export const bottomWaveSize =
  "[--wave-mask-height:1.5rem] sm:[--wave-mask-height:2.5rem]";

/** Estilos de máscara que cortan una sección con la ola inferior. */
export const bottomWaveMaskStyle: CSSProperties = {
  WebkitMaskImage: `linear-gradient(#000, #000), ${WAVE_MASK_IMAGE}`,
  WebkitMaskSize:
    "100% calc(100% - var(--wave-mask-height)), 100% var(--wave-mask-height)",
  WebkitMaskPosition: "top left, bottom left",
  WebkitMaskRepeat: "no-repeat",
  maskImage: `linear-gradient(#000, #000), ${WAVE_MASK_IMAGE}`,
  maskSize:
    "100% calc(100% - var(--wave-mask-height)), 100% var(--wave-mask-height)",
  maskPosition: "top left, bottom left",
  maskRepeat: "no-repeat",
};

type WaveProps = {
  className?: string;
};

/**
 * Borde ondulado del menú. Toma el color del texto (`text-bordo`, etc.)
 * y por defecto "cuelga" hacia abajo; con `rotate-180` apunta hacia arriba.
 */
export function Wave({ className = "" }: WaveProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox={WAVE_VIEWBOX}
      preserveAspectRatio="none"
      className={`block h-6 w-full fill-current sm:h-10 ${className}`}
    >
      <path d={WAVE_PATH} />
    </svg>
  );
}
