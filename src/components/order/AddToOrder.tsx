"use client";

import { motion, useReducedMotion } from "motion/react";
import type { OrderItemInput } from "@/lib/order";
import { useOrder } from "./OrderProvider";

type AddToOrderProps = {
  item: OrderItemInput;
  className?: string;
};

/**
 * "Agregar" que, una vez sumado el producto, se convierte en selector de cantidad:
 * así se ve de un vistazo qué ya está en el pedido.
 */
export function AddToOrder({ item, className = "" }: AddToOrderProps) {
  const { items, addItem, setQuantity } = useOrder();
  const reduceMotion = useReducedMotion();
  const quantity = items.find((entry) => entry.id === item.id)?.quantity ?? 0;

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
            onClick={() => addItem(item)}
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
              onClick={() => addItem(item)}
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
