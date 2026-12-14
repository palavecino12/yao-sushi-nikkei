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
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      className={`block h-6 w-full fill-current sm:h-10 ${className}`}
    >
      <path d="M0 0H1440V28C1320 60 1200 60 1080 34S840 6 720 32 480 62 360 36 120 4 0 32Z" />
    </svg>
  );
}
