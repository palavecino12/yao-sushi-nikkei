"use client";

import Image from "next/image";
import type { OrderItemInput } from "@/lib/order";
import {
  FlyingToCart,
  type FlightOrigin,
  type FlightTarget,
} from "./FlyingToCart";

export type ProductFlight = {
  id: number;
  item: OrderItemInput;
  from: FlightOrigin;
  to: FlightTarget;
};

type FlyingProductProps = {
  flight: ProductFlight;
  onComplete: () => void;
};

/** Producto que viaja hasta la bolsa del header. */
export function FlyingProduct({ flight, onComplete }: FlyingProductProps) {
  const { item } = flight;
  if (!item.image) return null;

  // Las tablas combinadas viajan con el mismo marco recortado que su tarjeta;
  // el resto de los productos, como la foto suelta del plato.
  const isTable = item.id.startsWith("table-");

  const imageClass = isTable
    ? "scale-[1.26] object-cover"
    : "object-contain drop-shadow-[0_10px_8px_rgba(18,13,12,0.22)]";

  return (
    <FlyingToCart
      from={flight.from}
      to={flight.to}
      onComplete={onComplete}
      className={
        isTable ? "overflow-hidden rounded-xl shadow-xl shadow-black/40" : ""
      }
    >
      {flight.from.src ? (
        // El mismo archivo que ya está en pantalla: se ve desde el primer frame.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={flight.from.src}
          alt=""
          draggable={false}
          className={`absolute inset-0 size-full ${imageClass}`}
        />
      ) : (
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 260px, 62vw"
          loading="eager"
          draggable={false}
          className={imageClass}
        />
      )}
    </FlyingToCart>
  );
}
