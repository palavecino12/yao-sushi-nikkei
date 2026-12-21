// Posiciones en % del contenedor: [izquierda, arriba, tamaño en rem, demora en segundos].
// Hay tres distribuciones para que cada pantalla no repita el mismo cielo.
const LAYOUTS: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
  [
    [88, 10, 5, 0],
    [6, 18, 2.4, 1.2],
    [74, 38, 3, 2.1],
    [-2, 52, 3.6, 0.6],
    [92, 70, 2.2, 1.7],
    [14, 86, 4.4, 2.6],
    [80, 92, 5.4, 0.3],
  ],
  [
    [4, 8, 4.4, 1.1],
    [90, 22, 2.6, 0],
    [16, 44, 2.2, 2.4],
    [96, 55, 4, 1.5],
    [8, 74, 2.8, 0.7],
    [84, 84, 3.4, 2.2],
    [46, 95, 2, 1.9],
  ],
  [
    [80, 6, 3.4, 0.4],
    [2, 30, 5, 2],
    [92, 46, 2.4, 1.3],
    [22, 66, 2.2, 0.9],
    [-1, 88, 3.4, 1.8],
    [88, 80, 4.8, 0.1],
  ],
];

type SparklesProps = {
  /** Cuál de las distribuciones usar. */
  variant?: 0 | 1 | 2;
  className?: string;
};

/** Estrellitas doradas de las historias. Decorativas: titilan solo si el movimiento está permitido. */
export function Sparkles({ variant = 0, className = "" }: SparklesProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {LAYOUTS[variant].map(([left, top, size, delay]) => (
        <svg
          key={`${left}-${top}`}
          viewBox="0 0 24 24"
          className="twinkle absolute fill-oro opacity-80"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width: `${size}rem`,
              height: `${size}rem`,
              "--twinkle-delay": `${delay}s`,
            } as React.CSSProperties
          }
        >
          <path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0Z" />
        </svg>
      ))}
    </div>
  );
}
