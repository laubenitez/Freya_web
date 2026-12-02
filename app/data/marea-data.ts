export interface Pillar {
  number: string;
  title: string;
  description: string;
}

export interface Finish {
  id: string;
  name: string;
  detail: string;
  accentHex: string;
}

export interface Shade {
  id: string;
  name: string;
  category: "labial" | "rubor";
  finishId: string;
  hex: string;
}

export const BRAND_THEME = {
  name: "Freya",
  tagline: "El color de ser tú.",
  colors: {
    backgroundLight: "#FFFFFF",
    backgroundBone: "#F5EFE6",
    rouge: "#9E1B24",
    wine: "#5C1322",
    petal: "#F3B8BD",
  },
};

export const PILLARS: Pillar[] = [
  {
    number: "01",
    title: "Pigmentos vivos",
    description:
      "Tonos pensados para adaptarse a la luz del día o de la noche sin perder intensidad ni naturalidad.",
  },
  {
    number: "02",
    title: "Texturas que cuidan",
    description:
      "Acabados satinados, mates suaves y brillos cómodos que se sienten ligeros desde la primera pasada.",
  },
  {
    number: "03",
    title: "Libre de reglas",
    description:
      "Combina labiales y rubores a tu gusto, prueba nuevos matices y cambia de mood cuando tú quieras.",
  },
];

export const FINISHES: Finish[] = [
  {
    id: "satinado",
    name: "Satinado",
    detail: "Equilibrio entre color definido y un brillo sutil de aspecto saludable.",
    accentHex: "#C9414C",
  },
  {
    id: "mate",
    name: "Mate",
    detail: "Acabado suave y uniforme que fija el tono sin resecar ni pesar.",
    accentHex: "#9E1B24",
  },
  {
    id: "gloss",
    name: "Gloss",
    detail: "Mayor brillo y dimensión óptica para destacar labios y pómulos.",
    accentHex: "#E58C95",
  },
];

export const SHADES: Shade[] = [
  { id: "petalo-suave", name: "Pétalo Suave", category: "rubor", finishId: "satinado", hex: "#F3B8BD" },
  { id: "rosa-marea", name: "Rosa Freya", category: "labial", finishId: "satinado", hex: "#C9414C" },
  { id: "rojo-puro", name: "Rojo Puro", category: "labial", finishId: "mate", hex: "#9E1B24" },
  { id: "vino-noche", name: "Vino Noche", category: "labial", finishId: "mate", hex: "#5C1322" },
  { id: "brillo-coral", name: "Brillo Coral", category: "rubor", finishId: "gloss", hex: "#E58C95" },
];