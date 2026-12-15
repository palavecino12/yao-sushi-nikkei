export type SushiTable = {
  pieces: number;
  dailyPrice: number; // tabla combinada del día
  customPrice: number; // tabla para armar
  image: string;
  photoScale: number; // alto relativo de la foto dentro de la tarjeta (0 a 1)
};

export const combinedTableInfo = {
  name: "Tabla combinada del día",
  description:
    "Piezas a elección del sushiman: salmón, langostino y kanikama en partes iguales.",
};

export const sushiTables: SushiTable[] = [
  { pieces: 15, dailyPrice: 17300, customPrice: 20700, image: "/tables/tabla-15piezas.png", photoScale: 0.72 },
  { pieces: 30, dailyPrice: 32500, customPrice: 39000, image: "/tables/tabla-30piezas.png", photoScale: 0.8 },
  { pieces: 45, dailyPrice: 47300, customPrice: 56700, image: "/tables/tabla-45piezas.png", photoScale: 0.87 },
  { pieces: 60, dailyPrice: 60000, customPrice: 72000, image: "/tables/tabla-60piezas.png", photoScale: 0.94 },
  { pieces: 100, dailyPrice: 95000, customPrice: 115000, image: "/tables/tabla-100piezas.jpeg", photoScale: 1 },
];
