import type { Branch } from "@/data/branches";

export type OrderItemInput = {
  id: string;
  name: string;
  price: number;
  detail?: string;
  /** Foto para mostrar en el carrito. */
  image?: string;
};

export type OrderItem = OrderItemInput & {
  quantity: number;
};

export function orderTotal(items: OrderItem[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function orderMessage(branch: Branch, items: OrderItem[]) {
  const lines = items.map((item) => {
    const detail = item.detail ? ` (${item.detail})` : "";
    return `- ${item.quantity} x ${item.name}${detail}: $${(
      item.price * item.quantity
    ).toLocaleString("es-AR")}`;
  });

  return [
    "¡Hola YAO! Quiero hacer este pedido:",
    "",
    ...lines,
    "",
    `Total: $${orderTotal(items).toLocaleString("es-AR")}`,
    `Sucursal: ${branch.name}`,
  ].join("\n");
}
