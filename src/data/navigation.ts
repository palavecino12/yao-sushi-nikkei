/**
 * Color de la barra del header según el fondo de la sección activa.
 * Va siempre al revés del fondo: `bordo` (texto blanco) sobre fondos claros
 * y `claro` (blanca con texto bordó) sobre fondos bordó.
 */
export type HeaderSurface = "bordo" | "claro";

export type HeaderStyle = {
  surface: HeaderSurface;
};

/**
 * Apartados de la portada (`/`): cada `id` coincide con el de su <section>.
 * `inIndex` marca los que aparecen en la barra índice de la intro del menú.
 */
export const menuSections: {
  id: string;
  label: string;
  header: HeaderStyle;
  inIndex?: boolean;
  /** Foto de la tarjeta del índice en escritorio. */
  image?: string;
}[] = [
  { id: "menu", label: "Menú", header: { surface: "bordo" } },
  { id: "sushi-libre", label: "Sushi libre", header: { surface: "bordo" }, inIndex: true, image: "/Sushi-buffet/sushi-libre.webp" },
  { id: "entradas", label: "Entradas", header: { surface: "claro" }, inIndex: true, image: "/starters/Langostinos-apanados.webp" },
  { id: "rolls", label: "Rolls", header: { surface: "bordo" }, inIndex: true, image: "/rolls/roll-4.webp" },
  { id: "tablas", label: "Tablas", header: { surface: "claro" }, inIndex: true, image: "/tables/tabla-45piezas.webp" },
  { id: "poke", label: "Yao Poke", header: { surface: "bordo" }, inIndex: true, image: "/poke/salmon.webp" },
  { id: "salsas", label: "Salsas adicionales", header: { surface: "bordo" } },
  { id: "contacto", label: "Pedidos", header: { surface: "bordo" } },
];

/** El hero no tiene `id`: es el estado inicial de la portada. */
export const heroHeader: HeaderStyle = { surface: "bordo" };
