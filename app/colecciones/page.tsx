import { Grand_Hotel } from "next/font/google";
import LipstickFanHero from "./LipstickFanHero";
import Skincare3DShowcase from "./Skincare3DShowcase";

const fontBrand = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const PALETTE_SHADES = [
  "#e28b96", // Rosa Pétalo
  "#c96f74", // Malva Suave
  "#b54b38", // Terracota Tibia
  "#9e1b24", // Rojo Rubí
  "#5c1322", // Vino Merlot
] as const;

/**
 * CSS global de la página: tipografía editorial + animaciones (clases `fx-*`).
 * Colores sólidos de paleta (sin degradados en textos ni botones).
 */
const COLECCIONES_FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');

.font-editorial-accent {
  font-family: ${fontBrand.style.fontFamily}, 'Grand Hotel', cursive;
}

/* ---------- Colores sólidos de paleta (sin degradados) ---------- */
.fx-title-base {
  color: #fffdf9;
  text-shadow: 0 2px 12px rgba(26, 9, 13, 0.45);
}
.fx-gradient-text {
  color: #e28b96;
  text-shadow: 0 3px 14px rgba(26, 9, 13, 0.45);
}
.fx-gradient-wine {
  color: #9e1b24;
}

#coleccion-3d {
  background-color: #f5efe6 !important;
}

/* ---------- Entradas ---------- */
@keyframes fx-rise {
  from { opacity: 0; transform: translateY(26px) rotate(2deg); }
  to { opacity: 1; transform: none; }
}
.fx-rise { animation: fx-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }

@keyframes fx-card-in {
  0% { opacity: 0; transform: translateY(70px) rotate(6deg) scale(0.88); }
  100% { opacity: 1; transform: none; }
}
.fx-card-in { animation: fx-card-in 1s cubic-bezier(0.22, 1.2, 0.36, 1) both; }

@keyframes fx-pop {
  from { transform: scale(0); opacity: 0; }
  70% { transform: scale(1.25); opacity: 1; }
  to { transform: scale(1); opacity: 1; }
}
.fx-pop { animation: fx-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) backwards; }

@keyframes fx-grow-w { from { width: 0; } }
.fx-grow-w { animation: fx-grow-w 1.2s 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards; }

@keyframes fx-draw { to { stroke-dashoffset: 0; } }
.fx-draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: fx-draw 1.4s 1.1s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

/* ---------- Movimiento continuo ---------- */
@keyframes fx-twinkle {
  0%, 100% { opacity: 0.2; transform: scale(0.55) rotate(0deg); }
  50% { opacity: 1; transform: scale(1.15) rotate(30deg); }
}
.fx-twinkle { animation: fx-twinkle 3.4s ease-in-out infinite; }

@keyframes fx-drift {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(40px, 28px, 0) scale(1.12); }
}
.fx-drift { animation: fx-drift 14s ease-in-out infinite; }
.fx-drift-rev { animation: fx-drift 17s ease-in-out infinite reverse; }

@keyframes fx-bob {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-9px) rotate(0.4deg); }
}
.fx-bob { animation: fx-bob 6s ease-in-out infinite; }

@keyframes fx-float-soft {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}
.fx-float-soft { animation: fx-float-soft 3.2s ease-in-out infinite; }

@keyframes fx-marquee { to { transform: translateX(-50%); } }
.fx-marquee { animation: fx-marquee 38s linear infinite; }
.fx-marquee:hover { animation-play-state: paused; }

/* ---------- Destellos al elegir un tono ---------- */
@keyframes fx-burst {
  0% { opacity: 0; transform: rotate(var(--a)) translateY(0) scale(0.2); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: rotate(var(--a)) translateY(-86px) scale(1); }
}
.fx-burst {
  opacity: 0;
  animation: fx-burst 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

/* ---------- Botones: elevación sólida ---------- */
.fx-btn {
  position: relative;
  overflow: hidden;
  background-color: #9e1b24;
  color: #fffdf9;
  transition: transform 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease, color 0.3s ease;
}
.fx-btn:hover {
  transform: translateY(-2px);
  background-color: #5c1322;
  box-shadow: 0 10px 24px -10px rgba(92, 19, 34, 0.55);
}

@media (prefers-reduced-motion: reduce) {
  .fx-rise, .fx-card-in, .fx-pop, .fx-grow-w,
  .fx-draw, .fx-twinkle, .fx-drift, .fx-drift-rev, .fx-bob, .fx-float-soft,
  .fx-marquee, .fx-burst {
    animation: none !important;
  }
  .fx-draw { stroke-dashoffset: 0; }
}
`;

export default function ColeccionesPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#faf6f1] text-ink">
      <style>{COLECCIONES_FONT_CSS}</style>

      {/* Hero editorial con modelo y abanico de 5 labiales en distintos tonos */}
      <LipstickFanHero />

      {/* Sección inferior redondeada con los 2 modelos 3D (Crema facial y Sérum con splash) */}
      <Skincare3DShowcase />
    </main>
  );
}