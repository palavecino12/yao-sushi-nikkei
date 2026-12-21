export type PokeIngredient = {
  name: string;
  image: string;
};

export const pokeBase: PokeIngredient = { name: "Base de arroz", image: "/poke/arroz.webp" };

export const pokeIngredients: PokeIngredient[] = [
  { name: "Langostinos", image: "/poke/langostino.webp" },
  { name: "Palta", image: "/poke/palta.webp" },
  { name: "Kanikama", image: "/poke/kanikama.webp" },
  { name: "Queso", image: "/poke/queso.webp" },
  { name: "Ceviche", image: "/poke/ceviche.webp" },
  { name: "Salmón", image: "/poke/salmon.webp" },
  { name: "Mango", image: "/poke/mango.webp" },
];
