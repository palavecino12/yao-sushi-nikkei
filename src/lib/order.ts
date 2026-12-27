/** Datos para dibujar la tabla armada en la miniatura del carrito. */
export type OrderTable = {
  pieces: number;
  image: string; // foto de la tabla vacía
  filled: Record<number, string>; // índice de lugar -> foto del roll
};

export type OrderItemInput = {
  id: string;
  name: string;
  price: number;
  detail?: string;
  /** Aviso que acompaña al producto en el carrito. */
  note?: string;
  /** Foto para mostrar en el carrito. */
  image?: string;
  table?: OrderTable;
};

export type OrderItem = OrderItemInput & {
  quantity: number;
};

export function orderTotal(items: OrderItem[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function orderMessage(items: OrderItem[]) {
  const lines = items.flatMap((item) => {
    const line = `• ${item.quantity} ${item.name} — $${(
      item.price * item.quantity
    ).toLocaleString("es-AR")}`;
    return item.detail ? [line, `  Piezas: ${item.detail}`] : [line];
  });

  return [
    "¡Hola YAO! Quiero hacer este pedido:",
    "",
    ...lines,
    "",
    `Total: $${orderTotal(items).toLocaleString("es-AR")}`,
    "",
    "¡Gracias!",
  ].join("\n");
}
