/** Curvatura compartida por la ola y por la máscara inferior de Entradas. */
export const WAVE_VIEWBOX = "0 0 1440 60";
export const WAVE_PATH =
  "M0 0H1440V28C1320 60 1200 60 1080 34S840 6 720 32 480 62 360 36 120 4 0 32Z";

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
