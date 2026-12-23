import Image from "next/image";
import paisaje from "../../../public/images/backgrounds/paisaje.webp";

type LandscapeProps = {
  className?: string;
  /** En el hero es la imagen más grande de la primera pantalla (LCP): se carga al instante. */
  eager?: boolean;
  /** Ancho con el que se dibuja, para que Next elija el tamaño de archivo justo. */
  sizes?: string;
};

/**
 * Ilustración de las pagodas. Es decorativa, por eso `alt=""`.
 * El archivo es tinta negra con fondo transparente, así no hace falta mezclarlo con el papel.
 * `quality={90}` evita que Next le ablande los trazos al recomprimirla.
 */
export function Landscape({
  className = "",
  eager = false,
  sizes = "(min-width: 1024px) 1100px, 100vw",
}: LandscapeProps) {
  return (
    <Image
      src={paisaje}
      alt=""
      sizes={sizes}
      quality={90}
      {...(eager ? { preload: true, fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className={`pointer-events-none h-auto w-full ${className}`}
    />
  );
}
