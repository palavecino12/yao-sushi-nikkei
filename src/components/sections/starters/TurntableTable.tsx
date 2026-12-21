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
      className="pointer-events-none absolute inset-0 z-0 rounded-full shadow-[0_14px_18px_rgba(18,13,12,0.35),0_28px_32px_rgba(18,13,12,0.22)]"
    >
      <Image
        src="/table/mesa.png"
        alt=""
        fill
        sizes={`${Math.ceil(size)}px`}
        draggable={false}
        className="pointer-events-none select-none object-contain"
      />
      {/* Reflejo de luz sobre la madera: viaja con la mesa y hace visible el giro. */}
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,222,180,0.24)_40deg,transparent_110deg,transparent_170deg,rgba(255,255,255,0.12)_220deg,transparent_295deg)]" />
    </div>
  );
}
