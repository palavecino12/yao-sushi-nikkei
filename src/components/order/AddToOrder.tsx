"use client";

import { motion, useReducedMotion } from "motion/react";
import type { MouseEvent } from "react";
import type { OrderItemInput } from "@/lib/order";
import type { FlightOrigin } from "./FlyingToCart";
import { useOrder } from "./OrderProvider";

type AddToOrderProps = {
  item: OrderItemInput;
  className?: string;
};

function elementOrigin(element: Element): FlightOrigin | undefined {
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return undefined;
  const img = element.querySelector("img");
  return {
    src: img?.complete && img.naturalWidth > 0 ? img.currentSrc : undefined,
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: rect.width,
    height: rect.height,
  };
}

/** Busca la imagen visible del producto para que el vuelo arranque desde ahí. */
function findProductOrigin(itemId: string): FlightOrigin | undefined {
  const elements =
    document.querySelectorAll<HTMLElement>("[data-product-image]");
  for (const element of elements) {
    if (element.dataset.productImage === itemId) {
      return elementOrigin(element);
    }
  }
  return undefined;
}

/**
 * "Agregar" que, una vez sumado el producto, se convierte en selector de cantidad:
 * así se ve de un vistazo qué ya está en el pedido.
 */
export function AddToOrder({ item, className = "" }: AddToOrderProps) {
  const { items, addItem, addItemFlying, setQuantity } = useOrder();
  const reduceMotion = useReducedMotion();
  const quantity = items.find((entry) => entry.id === item.id)?.quantity ?? 0;

  function handleAdd(event: MouseEvent<HTMLButtonElement>) {
    if (reduceMotion) {
      addItem(item);
      return;
    }
    // Si la imagen del producto no está a la vista, arranca desde el botón.
    const origin =
      findProductOrigin(item.id) ?? elementOrigin(event.currentTarget);
    addItemFlying(item, origin);
  }

  return (
    <div className={`flex justify-center self-center ${className}`}>
      <motion.div
        key={quantity > 0 ? "stepper" : "add"}
        initial={reduceMotion ? false : { scale: 0.85 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 22 }}
      >
        {quantity === 0 ? (
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Agregar ${item.name} al pedido`}
            className="add-button"
          >
            <span aria-hidden="true" className="text-2xl">+</span>
            Agregar
          </button>
        ) : (
          <div role="group" aria-label={`Cantidad de ${item.name}`} className="stepper">
            <button
              type="button"
              onClick={() => setQuantity(item.id, quantity - 1)}
              aria-label={`Quitar una unidad de ${item.name}`}
            >
              −
            </button>
            <span className="min-w-24 text-center font-display text-lg leading-none">
              {quantity} en tu pedido
            </span>
            <button
              type="button"
              onClick={handleAdd}
              aria-label={`Agregar una unidad de ${item.name}`}
            >
              +
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
