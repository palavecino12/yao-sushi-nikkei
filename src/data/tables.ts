export type SushiTable = {
  pieces: number;
  dailyPrice: number; // tabla combinada del día
  customPrice: number; // tabla para armar
  image: string;
  emptyImage: string; // tabla vacía para el armado
  photoScale: number; // alto relativo de la foto dentro de la tarjeta (0 a 1)
};

export const combinedTableInfo = {
  name: "Tabla combinada del día",
  description:
    "Piezas a elección del sushiman: salmón, langostino y kanikama en partes iguales.",
};

export const sushiTables: SushiTable[] = [
  { pieces: 15, dailyPrice: 17300, customPrice: 20700, image: "/tables/tabla-15piezas.png", emptyImage: "/empty-tables/tabla-vacia-15.png", photoScale: 0.72 },
  { pieces: 30, dailyPrice: 32500, customPrice: 39000, image: "/tables/tabla-30piezas.png", emptyImage: "/empty-tables/tabla-vacia-30.png", photoScale: 0.8 },
  { pieces: 45, dailyPrice: 47300, customPrice: 56700, image: "/tables/tabla-45piezas.png", emptyImage: "/empty-tables/tabla-vacia-45.png", photoScale: 0.87 },
  { pieces: 60, dailyPrice: 60000, customPrice: 72000, image: "/tables/tabla-60piezas.png", emptyImage: "/empty-tables/tabla-vacia-60.png", photoScale: 0.94 },
  { pieces: 100, dailyPrice: 95000, customPrice: 115000, image: "/tables/tabla-100piezas.png", emptyImage: "/empty-tables/tabla-vacia-100.png", photoScale: 1 },
];
