/**
 * Promos y sushi libre. Para cambiar precios o sumar una promo, editá solo este archivo:
 * la tarjeta de promos muestra todo lo que haya en `promos`.
 */

/** Días como los numera JavaScript: 0 = domingo, 1 = lunes … 6 = sábado. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const weekdayNames: Record<Weekday, string> = {
  0: "domingo",
  1: "lunes",
  2: "martes",
  3: "miércoles",
  4: "jueves",
  5: "viernes",
  6: "sábado",
};

export type PromoItem = {
  /** Mismo id que usa el producto en el pedido (ej: `table-daily-30`). */
  productId: string;
  label: string;
  price: number;
};

export type Promo = {
  id: string;
  name: string;
  /** Condiciones que se muestran al pie. */
  conditions: string;
  /** Precios agrupados por días. */
  schedule: { label: string; days: Weekday[]; items: PromoItem[] }[];
};

/** Filas de una promo de tablas combinadas a partir de [piezas, precio]. */
function tables(...prices: [pieces: number, price: number][]): PromoItem[] {
  return prices.map(([pieces, price]) => ({
    productId: `table-daily-${pieces}`,
    label: `${pieces} piezas`,
    price,
  }));
}

export const promos: Promo[] = [
  {
    id: "tablas-combinadas",
    name: "Tablas combinadas",
    conditions:
      "Precios válidos en efectivo o transferencia. Piezas a elección del sushiman: salmón, langostino y kanikama en partes iguales.",
    schedule: [
      { label: "Lunes", days: [1], items: tables([30, 26000], [45, 37800], [60, 48000]) },
      { label: "Martes y miércoles", days: [2, 3], items: tables([30, 27600], [45, 40200], [60, 51000]) },
      { label: "Jueves a domingo", days: [4, 5, 6, 0], items: tables([30, 29250], [45, 42570], [60, 54000]) },
    ],
  },
];

/** Precio promocional de un producto en un día, o `undefined` si no tiene. */
export function findPromoPrice(productId: string, day: Weekday) {
  for (const promo of promos) {
    for (const group of promo.schedule) {
      if (!group.days.includes(day)) continue;
      const item = group.items.find((entry) => entry.productId === productId);
      if (item) return item.price;
    }
  }
  return undefined;
}

export const sushiLibre = {
  pricePerPerson: 22900,
  paymentNote: "Valor por persona en efectivo",
  image: "/Sushi-buffet/sushi-libre.webp",
  /** Sucursales que toman reservas (slugs de `data/branches.ts`). */
  branchSlugs: ["juan-b-justo", "maipu", "san-martin-sur"],
  reservationMessage: "¡Hola YAO! Quiero reservar para el sushi libre.",
};
