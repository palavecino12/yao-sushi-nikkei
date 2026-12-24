"use client";

import { FlyingToCart } from "@/components/order/FlyingToCart";
import { TableBoard } from "./TableBoard";

export type TableFlight = {
  id: number;
  pieces: number;
  image: string;
  filled: Record<number, string>;
  /** Centro y tamaño del tablero ya vertical en pantalla. */
  from: { x: number; y: number; width: number; height: number };
  /** Centro del botón de la bolsa en el header. */
  to: { x: number; y: number };
  /** Mientras la tabla original se endereza, la copia espera sin mostrarse. */
  paused?: boolean;
};

type FlyingTableProps = {
  flight: TableFlight | null;
  onComplete: () => void;
};

/** Tabla armada que viaja hasta la bolsa del header con el vuelo compartido. */
export function FlyingTable({ flight, onComplete }: FlyingTableProps) {
  if (!flight) return null;

  return (
    <FlyingToCart
      key={flight.id}
      paused={flight.paused}
      from={flight.from}
      to={flight.to}
      onComplete={onComplete}
      className="overflow-hidden rounded-xl shadow-xl shadow-black/40"
    >
      <TableBoard
        pieces={flight.pieces}
        image={flight.image}
        filled={flight.filled}
      />
    </FlyingToCart>
  );
}
