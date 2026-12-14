export type SushiTable = {
  pieces: number;
  dailyPrice: number; // tabla combinada del día
  customPrice: number; // tabla para armar
  image: string;
};

export const sushiTables: SushiTable[] = [
  { pieces: 15, dailyPrice: 17300, customPrice: 20700, image: "/tables/tabla-15piezas.png" },
  { pieces: 30, dailyPrice: 32500, customPrice: 39000, image: "/tables/tabla-30piezas.png" },
  { pieces: 45, dailyPrice: 47300, customPrice: 56700, image: "/tables/tabla-45piezas.png" },
  { pieces: 60, dailyPrice: 60000, customPrice: 72000, image: "/tables/tabla-60piezas.png" },
  { pieces: 100, dailyPrice: 95000, customPrice: 115000, image: "/tables/tabla-100piezas.jpeg" },
];
