/** Links del header en desktop. "Sucursales" va aparte, como botón siempre visible. */
export const mainNav = [{ href: "/#tablas", label: "Menú" }];

/**
 * Color de la barra del header según el fondo de la sección activa.
 * Va siempre al revés del fondo: `bordo` (texto blanco) sobre fondos claros
 * y `claro` (blanca con texto bordó) sobre fondos bordó.
 */
export type HeaderSurface = "bordo" | "claro";

export type HeaderStyle = {
  surface: HeaderSurface;
};

/** Apartados de la carta: cada `id` coincide con el de su <section> en la portada (`/`). */
export const menuSections: {
  id: string;
  label: string;
  header: HeaderStyle;
}[] = [
  { id: "tablas", label: "Tablas", header: { surface: "claro" } },
  { id: "rolls", label: "Rolls", header: { surface: "bordo" } },
  { id: "poke", label: "Yao Poke", header: { surface: "claro" } },
  { id: "entradas", label: "Entradas", header: { surface: "bordo" } },
  { id: "contacto", label: "Pedidos", header: { surface: "bordo" } },
];

/** El hero no tiene `id`: es el estado inicial de la portada. */
export const heroHeader: HeaderStyle = { surface: "bordo" };
