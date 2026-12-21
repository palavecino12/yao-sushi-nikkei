type SwirlProps = {
  /** Espeja el dibujo para que pantallas seguidas no se vean iguales. */
  flip?: boolean;
  className?: string;
};

/**
 * Fondo "remolino" de las historias: cintas anchas más claras y más oscuras sobre bordó,
 * con líneas finas encima (`.scanlines`). Es solo un dibujo: `slice` lo agranda hasta
 * cubrir todo el contenedor sin deformarse, y lo que sobra se recorta.
 */
export function Swirl({ flip = false, className = "" }: SwirlProps) {
  return (
    <div
      aria-hidden="true"
      className={`scanlines pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-bordo ${className}`}
    >
      <svg
        viewBox="0 0 400 800"
        preserveAspectRatio="xMidYMid slice"
        className={`h-full w-full ${flip ? "-scale-x-100" : ""}`}
        fill="none"
        strokeLinecap="round"
      >
        {/* Cintas claras */}
        <path
          className="stroke-granate"
          strokeWidth={96}
          d="M470 40C330 110 380 260 250 320S60 400 120 520s240 120 210 300"
        />
        <path
          className="stroke-granate"
          strokeWidth={70}
          d="M-70 640C60 560 150 640 130 740"
        />
        {/* Cintas oscuras */}
        <path
          className="stroke-vino/70"
          strokeWidth={84}
          d="M-60 90C90 10 250 50 290 170S270 390 130 420-30 520 60 640"
        />
        <circle className="stroke-vino/60" cx={330} cy={650} r={120} strokeWidth={56} />
      </svg>
    </div>
  );
}
