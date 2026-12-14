import Image from "next/image";
import paisaje from "../../../public/images/backgrounds/paisaje.webp";

type LandscapeProps = {
  className?: string;
};

/** Ilustración de las pagodas. Es decorativa, por eso `alt=""`. */
export function Landscape({ className = "" }: LandscapeProps) {
  return (
    <Image
      src={paisaje}
      alt=""
      sizes="(min-width: 1024px) 1100px, 100vw"
      className={`pointer-events-none h-auto w-full mix-blend-multiply ${className}`}
    />
  );
}
