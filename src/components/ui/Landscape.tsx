import Image from "next/image";
import paisaje from "../../../public/images/backgrounds/paisaje.webp";

type LandscapeProps = {
  className?: string;
  /** En el hero es la imagen más grande de la primera pantalla (LCP): se carga al instante. */
  eager?: boolean;
};

/** Ilustración de las pagodas. Es decorativa, por eso `alt=""`. */
export function Landscape({ className = "", eager = false }: LandscapeProps) {
  return (
    <Image
      src={paisaje}
      alt=""
      sizes="(min-width: 1024px) 1100px, 100vw"
      loading={eager ? "eager" : "lazy"}
      className={`pointer-events-none h-auto w-full mix-blend-multiply ${className}`}
    />
  );
}
