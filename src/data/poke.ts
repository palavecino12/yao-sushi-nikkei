export type PokeIngredient = {
  name: string;
  image: string;
};

export const pokeBase: PokeIngredient = { name: "Base de arroz", image: "/poke/arroz.png" };

export const pokeIngredients: PokeIngredient[] = [
  { name: "Langostinos", image: "/poke/langostino.png" },
  { name: "Palta", image: "/poke/palta.png" },
  { name: "Kanikama", image: "/poke/kanikama.png" },
  { name: "Queso", image: "/poke/queso.png" },
  { name: "Ceviche", image: "/poke/ceviche.png" },
  { name: "Salmón", image: "/poke/salmon.png" },
  { name: "Mango", image: "/poke/mango.png" },
];
