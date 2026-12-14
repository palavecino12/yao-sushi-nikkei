import Image from "next/image";

type CloudProps = {
  variant: 1 | 2 | 3;
  className?: string; // posición, tamaño y opacidad
};

export function Cloud({ variant, className = "" }: CloudProps) {
  return (
    <Image
      src={`/images/backgrounds/nube-${variant}-vtracer-color.svg`}
      alt=""
      width={640}
      height={variant === 3 ? 326 : 372}
      className={`cloud pointer-events-none absolute ${className}`}
    />
  );
}
