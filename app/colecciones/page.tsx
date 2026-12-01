import { Grand_Hotel } from "next/font/google";
import LipstickFanHero from "./LipstickFanHero";
import Skincare3DShowcase from "./Skincare3DShowcase";

const fontBrand = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const COLECCIONES_FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');

.font-editorial-accent {
  font-family: ${fontBrand.style.fontFamily}, 'Grand Hotel', cursive;
}
`;

export default function ColeccionesPage() {
  return (
    <main className="min-h-screen bg-[#faf6f1] text-ink">
      <style>{COLECCIONES_FONT_CSS}</style>

      {/* Hero editorial con modelo y abanico de 5 labiales en distintos tonos */}
      <LipstickFanHero />

      {/* Sección inferior redondeada con los 2 modelos 3D (Crema facial y Sérum con splash) */}
      <Skincare3DShowcase />
    </main>
  );
}