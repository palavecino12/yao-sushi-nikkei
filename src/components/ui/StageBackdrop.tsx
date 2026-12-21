type StageBackdropProps = {
  /** `dark`: fondos bordó (Yao Poke); `light`: papel (Entradas). */
  tone?: "dark" | "light";
};

/**
 * Escenario de luz y sombra para las pantallas del menú: un foco cálido, un
 * piso apenas más oscuro y una viñeta en los bordes. Rompe el color plano y
 * hace que las fotos se despeguen del fondo. Es decorativo y no anima nada.
 */
export function StageBackdrop({ tone = "dark" }: StageBackdropProps) {
  if (tone === "light") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* Foco cálido detrás de la mesa. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_62%,rgba(244,223,224,0.75)_0%,rgba(244,223,224,0.3)_42%,rgba(244,223,224,0)_70%)]" />
        {/* Piso: apenas más oscuro abajo. */}
        <div className="absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(to_top,rgba(128,0,0,0.07)_0%,rgba(128,0,0,0.02)_45%,rgba(128,0,0,0)_100%)]" />
        {/* Viñeta suave en los bordes. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_42%,rgba(128,0,0,0.12)_100%)]" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    >
      {/* Foco cálido detrás de la órbita. */}
      <div className="absolute left-1/2 top-1/2 size-[150vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(227,34,39,0.32)_0%,rgba(227,34,39,0.1)_45%,rgba(227,34,39,0)_72%)]" />
      {/* Piso oscuro. */}
      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(to_top,rgba(87,0,6,0.6)_0%,rgba(87,0,6,0.22)_45%,rgba(87,0,6,0)_100%)]" />
      {/* Viñeta. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_38%,rgba(18,13,12,0.4)_100%)]" />
      {/* Grano de impresión. */}
      <div className="grain-dark absolute inset-0" />
    </div>
  );
}
