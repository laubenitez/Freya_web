export type BeautyCategory =
  | "base"
  | "corrector"
  | "polvo"
  | "gloss"
  | "labial"
  | "paleta"
  | "serum";

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  brand: string;
  thumbnail: string;
  rating: number;
  category: BeautyCategory;
}

export const FREYA_MAKEUP_PRODUCTS: Product[] = [
  {
    id: 1,
    title: "Base Fluida Segunda Piel",
    description:
      "Cobertura modulable con acabado satinado natural que unifica y suaviza el tono.",
    price: 150.000,
    brand: "Freya",
    thumbnail: "/products/base.png",
    rating: 4.8,
    category: "base",
  },
  {
    id: 2,
    title: "Corrector Líquido Luminoso",
    description:
      "Ilumina la mirada y difumina imperfecciones sin marcar líneas de expresión.",
    price: 110.000,
    brand: "Freya",
    thumbnail: "/products/corrector.png",
    rating: 4.8,
    category: "corrector",
  },
  {
    id: 3,
    title: "Polvo Traslúcido Seda",
    description:
      "Polvo suelto ultra fino que sella el maquillaje con acabado suave y sin brillo.",
    price: 87.950,
    brand: "Freya",
    thumbnail: "/products/polvo.png",
    rating: 4.9,
    category: "polvo",
  },
  {
    id: 4,
    title: "Gloss Espejo Rubí",
    description:
      "Brillo labial confortable con efecto jugoso y destello sutil de larga duración.",
    price: 65.800,
    brand: "Freya",
    thumbnail: "/products/gloss.png",
    rating: 4.8,
    category: "gloss",
  },
  {
    id: 5,
    title: "Rubor Icónico Pink",
    description:
      "Barra pigmentada de acabado cremoso y elegante en una sola pasada.",
    price: 125.450,
    brand: "Freya",
    thumbnail: "/products/rubor.png",
    rating: 4.9,
    category: "labial",
  },
  {
    id: 6,
    title: "Paleta Ritual de Color",
    description:
      "Tonos versátiles de alta adherencia y fácil difuminado para mejillas y párpados.",
    price: 350.000,
    brand: "Freya",
    thumbnail: "/products/paleta.png",
    rating: 4.9,
    category: "paleta",
  },
  {
    id: 7,
    title: "Sérum Tint Luminoso",
    description:
      "Textura ligera con pigmentos minerales que aporta frescura y vitalidad al rostro.",
    price: 180.000,
    brand: "Freya",
    thumbnail: "/products/serum.png",
    rating: 4.8,
    category: "serum",
  },
  {
    id: 8,
    title: "Labial Vino Terciopelo",
    description:
      "Matiz vino profundo con sensación suave y confortable para día o noche.",
    price: 95.700,
    brand: "Freya",
    thumbnail: "/products/labial.png",
    rating: 4.9,
    category: "labial",
  },
];

export async function getBeautyProducts(): Promise<Product[]> {
  return FREYA_MAKEUP_PRODUCTS;
}