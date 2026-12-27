export type Roll = {
  name: string;
  description: string;
  image: string;
};

// Fotos de rolls disponibles. Todavía no sabemos qué roll del menú muestra cada
// una, así que se reparten en ciclo hasta confirmar el mapeo real.
export const rollPhotos = [1, 2, 3, 4, 5].map((n) => `/rolls/roll-${n}.webp`);

const menuRolls: Omit<Roll, "image">[] = [
  { name: "Yao Mex", description: "Queso finlandia, kanikama y mango, coronado de doritos" },
  { name: "Cevichado Roll", description: "Kanikama, palta y ceviche de salmón" },
  { name: "New York", description: "Salmón, palta y sésamo mixto" },
  { name: "New York Phila", description: "Queso finlandia, salmón, palta y sésamo" },
  { name: "Futurama Roll", description: "Langostino, palta, sésamo mixto y salsa futurama" },
  { name: "Feel", description: "Salmón y queso finlandia envuelto en tamago, coronado con ciboulette" },
  { name: "Spicy Roll", description: "Pescado blanco en tempura, queso y verdeo, envuelto en arroz cubierto con salsa spicy" },
  { name: "Avocado", description: "Langostino y queso finlandia envuelto con salsa rocoto dulce" },
  { name: "Wine", description: "Salmón, queso finlandia coronado con hilos de batata y salsa Malbec" },
  { name: "Crispy", description: "Kanikama, palta y sésamo mixto con salsa teriyaki" },
  { name: "Huancaina Roll", description: "Salmón, langostinos y queso coronado con salsa huancaina" },
  { name: "Teriyaki Roll", description: "Langostino, queso finlandia y palta cubierto con lonja de salmón" },
  { name: "Citrus", description: "Langostino, queso finlandia envuelto en tamago, coronado con hilos de batata y salsa honey" },
  { name: "Doble Cheese Caramel", description: "Langostino apanado y queso, cubierto por más queso y almendras caramelizadas" },
];

export const rolls: Roll[] = menuRolls.map((roll, index) => ({
  ...roll,
  image: rollPhotos[index % rollPhotos.length],
}));

export const hotRolls: Roll[] = [
  {
    name: "Hot Salmón",
    description: "Roll apanado de salmón grillado y queso finlandia",
    image: "/rolls/hotroll-1.webp",
  },
  {
    name: "Hot Lango",
    description: "Roll apanado de langostino y queso finlandia",
    image: "/rolls/hotroll-2.webp",
  },
];

export const extraSauces: { name: string }[] = [
  { name: "Salsa de soja" },
  { name: "Salsa teriyaki" },
  { name: "Salsa wine" },
  { name: "Salsa honey" },
  { name: "Salsa rocoto dulce" },
];
