"use client";

import Image from "next/image";

type TurntableTableProps = {
  /** Diámetro de la mesa, en píxeles. */
  size: number;
};

/**
 * Capa visual de la mesa de madera. Vive dentro de la capa giratoria que
 * comparte con los platos, así la mesa y los platos giran siempre juntos.
 */
export function TurntableTable({ size }: TurntableTableProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 rounded-full shadow-[0_6px_8px_rgba(40,16,8,0.38),0_18px_22px_rgba(40,16,8,0.34),0_34px_40px_rgba(40,16,8,0.22)]"
    >
      <Image
        src="/table/mesa.png"
        alt=""
        fill
        sizes={`${Math.ceil(size)}px`}
        draggable={false}
        className="pointer-events-none select-none object-contain"
      />
      {/* Luz arriba-izquierda y sombra en el borde: le dan volumen a la madera. */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_38%_30%,rgba(255,232,200,0.22)_0%,rgba(255,232,200,0.06)_38%,rgba(18,13,12,0)_62%,rgba(18,13,12,0.38)_100%)]" />
      {/* Reflejo de luz sobre la madera: viaja con la mesa y hace visible el giro. */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,222,180,0.24)_40deg,transparent_110deg,transparent_170deg,rgba(255,255,255,0.12)_220deg,transparent_295deg)]" />
    </div>
  );
}
