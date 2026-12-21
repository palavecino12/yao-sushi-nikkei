import Image from "next/image";

type LogoBadgeProps = {
  /** Tamaño y posición (por ejemplo `size-28`). El gato se agranda solo para pasarse del aro. */
  className?: string;
};

/**
 * El gato de YAO dentro de un aro blanco, como en las historias: las orejas y los bigotes
 * se pasan un poquito del círculo.
 */
export function LogoBadge({ className = "size-28" }: LogoBadgeProps) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full bg-white shadow-[0_5px_0_0_var(--color-ink)] ${className}`}
    >
      <Image
        src="/images/brand/logo-vtracer-color.svg"
        alt=""
        width={640}
        height={500}
        className="absolute left-1/2 top-1/2 h-auto w-[142%] max-w-none -translate-x-[49%] -translate-y-[52%]"
      />
    </span>
  );
}
