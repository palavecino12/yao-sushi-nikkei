export type Starter = {
  name: string;
  price: number;
  image: string;
  /** Variante de tamaño para nombres especialmente largos en pantallas chicas. */
  titleSize?: "default" | "compact";
  /**
   * Recorte del plato dentro del PNG, en porcentaje de su caja cuadrada.
   * Los archivos tienen márgenes distintos, así que estos valores hacen que
   * todos los platos se vean del mismo tamaño y centrados sobre la mesa.
   */
  plate: {
    width: number;
    height: number;
    left: number;
    top: number;
  };
};

export const starters: Starter[] = [
  {
    name: "Langostinos apanados",
    price: 12900,
    image: "/starters/Langostinos-apanados.webp",
    plate: { width: 151.18, height: 113.39, left: -24.41, top: -9.06 },
  },
  {
    name: "Arrolladitos primavera",
    price: 8900,
    image: "/starters/Arrolladitos-primavera.webp",
    plate: { width: 128.79, height: 193.19, left: -14.86, top: -47.21 },
  },
  {
    name: "Gyozas de cerdo",
    price: 8400,
    image: "/starters/Gyozas-cerdo.webp",
    plate: { width: 159.14, height: 116.13, left: -44.49, top: -9.95 },
  },
  {
    name: "Porción de rabas",
    price: 15500,
    image: "/starters/Porcion-rabas.webp",
    plate: { width: 215.5, height: 117.57, left: -57.99, top: -9.27 },
  },
  {
    name: "Empanadas de camarón y queso",
    price: 7500,
    image: "/starters/Empanadas-camaron-queso.webp",
    titleSize: "compact",
    plate: { width: 147.53, height: 109.23, left: -23.26, top: -4.8 },
  },
];
