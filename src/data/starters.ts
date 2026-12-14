export type Starter = {
  name: string;
  price: number;
  image: string;
  imagePosition?: string; // si el plato no está centrado en la foto
};

export const starters: Starter[] = [
  { name: "Langostinos apanados", price: 12900, image: "/starters/Langostinos-apanados.png" },
  { name: "Arrolladitos primavera", price: 8900, image: "/starters/Arrolladitos-primavera.png" },
  { name: "Gyozas de cerdo", price: 8400, image: "/starters/Gyozas-cerdo.png", imagePosition: "right" },
  { name: "Porción de rabas", price: 15500, image: "/starters/Porcion-rabas.png" },
  { name: "Empanadas de camarón y queso", price: 7500, image: "/starters/Empanadas-camaron-queso.png" },
];
