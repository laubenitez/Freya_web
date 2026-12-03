"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Cormorant_Garamond, Grand_Hotel } from "next/font/google";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import DualMakeupShowcase from "./components/DualMakeupShowcase";

const RosePaletteScrolly = dynamic(
  () => import("./components/RosePaletteScrolly"),
  { ssr: false }
);

const APK_DOWNLOAD_URL = "https://freya-ten-coral.vercel.app/downloads/freya.apk";

/* ---------- Tipografías ---------- */
const fontDisplay = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const fontTitle = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/* ---------- Estilos de animación y respaldo de fuentes ---------- */
const MOTION_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Grand+Hotel&display=swap');

.font-display-safe {
  font-family: ${fontDisplay.style.fontFamily}, 'Cormorant Garamond', Georgia, serif;
}

.font-title {
  font-family: ${fontTitle.style.fontFamily}, 'Grand Hotel', cursive;
  font-weight: 400;
  font-style: normal;
  letter-spacing: normal;
}

.reveal {
  opacity: 0;
  transform: translate3d(var(--rx, 0), var(--ry, 28px), 0);
  filter: blur(6px);
  transition:
    opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1) var(--rd, 0ms),
    transform 0.9s cubic-bezier(0.22, 1, 0.36, 1) var(--rd, 0ms),
    filter 0.9s cubic-bezier(0.22, 1, 0.36, 1) var(--rd, 0ms);
  will-change: opacity, transform;
}
.reveal.is-visible { opacity: 1; transform: none; filter: none; }

.script-word {
  display: inline-block;
  font-size: 1.2em;
  line-height: 0.95;
  padding: 0 0.12em;
  font-weight: 400;
  font-style: normal;
  opacity: 0;
  transform: translateY(10px);
  transition:
    opacity 1.1s cubic-bezier(0.22, 1, 0.36, 1) var(--rd, 200ms),
    transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) var(--rd, 200ms);
}
.script-word.is-visible {
  opacity: 1;
  transform: translateY(0);
}

/* ---- Transición hero → sección hueso ---- */
.hero-stage {
  --hero-p: 0;
}
.hero-content {
  transform: translate3d(0, calc(var(--hero-p) * -56px), 0)
    scale(calc(1 - var(--hero-p) * 0.04));
  opacity: calc(1 - var(--hero-p) * 0.2);
  transform-origin: 50% 100%;
  will-change: transform, opacity;
}

/* ---- Elementos que se mueven alrededor de la modelo ---- */
.accent {
  position: absolute;
  pointer-events: none;
  will-change: transform, opacity;
}

@keyframes accent-float {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(var(--rot, 0deg)); }
  50% { transform: translate3d(var(--dx, 8px), var(--dy, -20px), 0) rotate(calc(var(--rot, 0deg) + 8deg)); }
}
.accent-float {
  animation: accent-float var(--dur, 7s) ease-in-out var(--delay, 0s) infinite;
}

@keyframes accent-twinkle {
  0%, 100% { transform: scale(0.4) rotate(0deg); opacity: 0.15; }
  50% { transform: scale(1) rotate(45deg); opacity: 1; }
}
.accent-twinkle {
  animation: accent-twinkle var(--dur, 3.2s) ease-in-out var(--delay, 0s) infinite;
}

@keyframes accent-petal {
  0% { transform: translate3d(0, -12%, 0) rotate(0deg); opacity: 0; }
  12% { opacity: 0.95; }
  50% { transform: translate3d(var(--sway, 26px), 210px, 0) rotate(180deg); }
  88% { opacity: 0.85; }
  100% { transform: translate3d(calc(var(--sway, 26px) * -0.6), 440px, 0) rotate(360deg); opacity: 0; }
}
.accent-petal {
  animation: accent-petal var(--dur, 10s) linear var(--delay, 0s) infinite;
}

@keyframes accent-orbit {
  to { transform: rotate(360deg); }
}
.accent-orbit {
  animation: accent-orbit var(--dur, 46s) linear infinite;
}

@keyframes accent-pulse {
  0%, 100% { transform: scale(1); opacity: 0.55; }
  50% { transform: scale(1.12); opacity: 0.9; }
}
.accent-pulse {
  animation: accent-pulse var(--dur, 6s) ease-in-out var(--delay, 0s) infinite;
}

/* ---- Hovers de la sección del juego ---- */
.game-panel { transition: border-color 0.4s ease, box-shadow 0.4s ease; }
.game-panel:hover { border-color: rgba(158,27,36,0.35); box-shadow: 0 24px 60px rgba(92,19,34,0.12); }

.game-chip { transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease; }
.game-chip span { transition: color 0.3s ease; }
.game-chip:hover { transform: translateY(-6px) rotate(-2deg); background-color: #9e1b24; box-shadow: 0 12px 24px rgba(92,19,34,0.25); }
.game-chip:hover span { color: #fff; }

.game-button { transition: transform 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease; }
.game-button:hover { transform: translateY(-3px) scale(1.04); box-shadow: 0 12px 26px rgba(158,27,36,0.35); }
.game-arrow { display: inline-block; transition: transform 0.3s ease; }
.game-button:hover .game-arrow { transform: translateY(4px); }

@media (prefers-reduced-motion: reduce) {
  .game-chip, .game-button, .game-arrow { transition: none !important; transform: none !important; }
  .reveal, .script-word {
    opacity: 1 !important;
    transform: none !important;
    filter: none !important;
    transition: none !important;
  }
  .accent-float, .accent-twinkle, .accent-petal, .accent-orbit, .accent-pulse {
    animation: none !important;
  }
  .accent-petal { opacity: 0.6; }
  .hero-content { transform: none !important; opacity: 1 !important; }
}
`;

/* ---------- Helpers de animación ---------- */
function useInView<T extends HTMLElement>(threshold = 0.08) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -4% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, visible };
}

function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left";
}) {
  const { ref, visible } = useInView<HTMLDivElement>();
  const style = {
    "--rx": direction === "left" ? "28px" : "0px",
    "--ry": direction === "up" ? "28px" : "0px",
    "--rd": `${delay}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      style={style}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/** Palabra en cursiva pegada */
function ScriptWord({ children }: { children: ReactNode }) {
  const { ref, visible } = useInView<HTMLSpanElement>(0.05);
  return (
    <span
      ref={ref}
      style={{ "--rd": "200ms" } as CSSProperties}
      className={`script-word font-title text-rouge ${
        visible ? "is-visible" : ""
      }`}
    >
      {children}
    </span>
  );
}

/* ---------- Elementos flotantes alrededor de la modelo ---------- */
function Sparkle({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      aria-hidden="true"
    >
      <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
    </svg>
  );
}

const PETALS = [
  { left: "6%", top: "6%", w: 14, h: 18, dur: 11, delay: 0, sway: 30, bg: "linear-gradient(135deg,#f3b8bd,#c9414c)" },
  { left: "24%", top: "0%", w: 11, h: 15, dur: 9, delay: 2.5, sway: -24, bg: "linear-gradient(135deg,#fbd5d8,#e07a84)" },
  { left: "78%", top: "4%", w: 16, h: 21, dur: 12, delay: 1, sway: 34, bg: "linear-gradient(135deg,#e58c95,#9e1b24)" },
  { left: "92%", top: "12%", w: 12, h: 16, dur: 10, delay: 4, sway: -28, bg: "linear-gradient(135deg,#f6c4c8,#b8303b)" },
  { left: "56%", top: "-2%", w: 10, h: 14, dur: 13, delay: 6, sway: 22, bg: "linear-gradient(135deg,#fde3e4,#d9606b)" },
];

const SPARKLES = [
  { left: "4%", top: "30%", size: 20, dur: 3.4, delay: 0, color: "#9e1b24" },
  { left: "90%", top: "38%", size: 26, dur: 4.1, delay: 0.8, color: "#c9414c" },
  { left: "14%", top: "62%", size: 14, dur: 3.1, delay: 1.6, color: "#5c1322" },
  { left: "84%", top: "66%", size: 18, dur: 3.7, delay: 2.2, color: "#9e1b24" },
  { left: "70%", top: "22%", size: 12, dur: 2.9, delay: 0.4, color: "#e58c95" },
  { left: "30%", top: "18%", size: 16, dur: 3.9, delay: 1.2, color: "#c9414c" },
];

const ORBS = [
  { left: "-2%", top: "46%", size: 64, dur: 7, delay: 0, dx: "14px", dy: "-26px", bg: "radial-gradient(circle at 30% 30%, #fff 0%, #f3b8bd 40%, rgba(158,27,36,0.35) 100%)" },
  { left: "88%", top: "52%", size: 48, dur: 8.5, delay: 1.5, dx: "-12px", dy: "-22px", bg: "radial-gradient(circle at 30% 30%, #fff 0%, #e58c95 45%, rgba(92,19,34,0.4) 100%)" },
  { left: "10%", top: "82%", size: 34, dur: 6.5, delay: 3, dx: "10px", dy: "-18px", bg: "radial-gradient(circle at 30% 30%, #fff 0%, #f6c4c8 50%, rgba(158,27,36,0.3) 100%)" },
];

function FloatingAccents({ layer }: { layer: "back" | "front" }) {
  if (layer === "back") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <div
          className="accent accent-orbit inset-[2%] rounded-full border border-dashed border-[#9e1b24]/30"
          style={{ "--dur": "52s" } as CSSProperties}
        >
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#9e1b24]" />
          <span className="absolute bottom-[18%] -right-1.5 h-2.5 w-2.5 rounded-full bg-[#e58c95]" />
          <span className="absolute bottom-[8%] left-[6%] h-2 w-2 rounded-full bg-[#5c1322]" />
        </div>
        <div
          className="accent accent-orbit inset-[12%] rounded-full border border-[#9e1b24]/15"
          style={
            { "--dur": "70s", animationDirection: "reverse" } as CSSProperties
          }
        >
          <span className="absolute top-[16%] -left-1 h-2 w-2 rounded-full bg-[#c9414c]" />
          <span className="absolute -bottom-1 right-[24%] h-2.5 w-2.5 rounded-full bg-[#f3b8bd]" />
        </div>

        <div
          className="accent accent-pulse inset-x-[14%] top-[18%] h-[55%] rounded-full blur-2xl"
          style={
            {
              "--dur": "7s",
              background:
                "radial-gradient(circle, rgba(243,184,189,0.55) 0%, transparent 70%)",
            } as CSSProperties
          }
        />

        {ORBS.slice(0, 1).map((o, i) => (
          <span
            key={i}
            className="accent accent-float rounded-full"
            style={
              {
                left: o.left,
                top: o.top,
                width: o.size,
                height: o.size,
                background: o.bg,
                "--dur": `${o.dur}s`,
                "--delay": `${o.delay}s`,
                "--dx": o.dx,
                "--dy": o.dy,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      {PETALS.map((p, i) => (
        <span
          key={`petal-${i}`}
          className="accent accent-petal"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.w,
              height: p.h,
              borderRadius: "100% 0 100% 0",
              background: p.bg,
              boxShadow: "0 3px 8px rgba(92,19,34,0.18)",
              "--dur": `${p.dur}s`,
              "--delay": `${p.delay}s`,
              "--sway": `${p.sway}px`,
            } as CSSProperties
          }
        />
      ))}

      {SPARKLES.map((s, i) => (
        <span
          key={`sparkle-${i}`}
          className="accent accent-twinkle"
          style={
            {
              left: s.left,
              top: s.top,
              "--dur": `${s.dur}s`,
              "--delay": `${s.delay}s`,
            } as CSSProperties
          }
        >
          <Sparkle size={s.size} color={s.color} />
        </span>
      ))}

      {ORBS.slice(1).map((o, i) => (
        <span
          key={`orb-${i}`}
          className="accent accent-float rounded-full"
          style={
            {
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: o.bg,
              boxShadow: "0 8px 20px rgba(92,19,34,0.18)",
              "--dur": `${o.dur}s`,
              "--delay": `${o.delay}s`,
              "--dx": o.dx,
              "--dy": o.dy,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

const PILLARS = [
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

const FINISHES = [
  {
    name: "Satinado",
    detail: "Equilibrio entre color definido y un brillo sutil de aspecto saludable.",
  },
  {
    name: "Mate",
    detail: "Acabado suave y uniforme que fija el tono sin resecar ni pesar.",
  },
  {
    name: "Gloss",
    detail: "Mayor brillo y dimensión óptica para destacar labios y pómulos.",
  },
];

/* Tarjeta de póker (As de corazones) con el QR de descarga.
   Usa las clases .font-title y .font-display-safe definidas en la página. */

const CARD_CSS = `
.poker-wrap {
  position: relative;
  width: 100%;
  max-width: 300px;
  aspect-ratio: 5 / 7;
  margin: 12px auto;
}

.poker-card {
  position: absolute;
  inset: 0;
  border-radius: 20px;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease;
}

/* Cartas traseras (abanico) */
.poker-back {
  border: 6px solid #fff;
  background-color: #7a1722;
  background-image:
    repeating-linear-gradient(45deg, rgba(243,184,189,0.22) 0 1px, transparent 1px 11px),
    repeating-linear-gradient(-45deg, rgba(243,184,189,0.22) 0 1px, transparent 1px 11px);
  box-shadow: 0 10px 24px rgba(92,19,34,0.18);
}
.poker-back-1 { transform: rotate(-9deg) translateX(-10px); background-color: #5c1322; }
.poker-back-2 { transform: rotate(7deg) translateX(10px); background-color: #9e1b24; }

/* Carta principal */
.poker-front {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  text-align: center;
  background: linear-gradient(160deg, #ffffff 0%, #fffaf6 55%, #fbeaea 100%);
  border: 1px solid rgba(92,19,34,0.16);
  box-shadow: 0 18px 40px rgba(92,19,34,0.22);
  transform: rotate(-1.5deg);
}
.poker-front::before,
.poker-front::after {
  content: "";
  position: absolute;
  pointer-events: none;
}
.poker-front::before {
  inset: 9px;
  border: 1.5px solid rgba(158,27,36,0.55);
  border-radius: 13px;
}
.poker-front::after {
  inset: 13px;
  border: 1px solid rgba(158,27,36,0.22);
  border-radius: 10px;
}

.poker-wrap:hover .poker-front { transform: rotate(0deg) translateY(-8px); box-shadow: 0 28px 52px rgba(92,19,34,0.26); }
.poker-wrap:hover .poker-back-1 { transform: rotate(-14deg) translateX(-20px); }
.poker-wrap:hover .poker-back-2 { transform: rotate(12deg) translateX(20px); }

.poker-qr, .poker-title, .poker-index, .poker-caption, .poker-meta { transition: all 0.35s ease; }
.poker-wrap:hover .poker-qr { transform: scale(1.06); border-color: #9e1b24; box-shadow: 0 12px 26px rgba(92,19,34,0.22); }
.poker-wrap:hover .poker-title { transform: scale(1.12); }
.poker-wrap:hover .poker-index-top { transform: scale(1.18) rotate(-8deg); }
.poker-wrap:hover .poker-index-bottom { transform: rotate(172deg) scale(1.18); }
.poker-wrap:hover .poker-caption { letter-spacing: 0.24em; color: #9e1b24; }
.poker-meta { padding: 3px 12px; border-radius: 999px; }
.poker-meta:hover { background: #9e1b24; color: #fff; }

/* Índices de las esquinas */
.poker-index {
  position: absolute;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: #9e1b24;
  line-height: 1;
  font-size: 30px;
  font-weight: 600;
}
.poker-index-top { top: 20px; left: 20px; }
.poker-index-bottom { bottom: 20px; right: 20px; transform: rotate(180deg); }

.poker-title {
  color: #9e1b24;
  font-size: 40px;
  line-height: 1;
  margin: 0;
}

.poker-qr {
  width: 66%;
  aspect-ratio: 1;
  box-sizing: border-box;
  padding: 10px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid rgba(158,27,36,0.3);
  box-shadow: 0 6px 16px rgba(92,19,34,0.1);
}
.poker-qr img { display: block; width: 100%; height: 100%; object-fit: contain; }

.poker-caption {
  margin: 0;
  color: #5c1322;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.poker-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #9e1b24;
  font-size: 11px;
}

@media (max-width: 380px) {
  .poker-index { font-size: 22px; }
  .poker-index-top { top: 18px; left: 18px; }
  .poker-index-bottom { bottom: 18px; right: 18px; }
  .poker-title { font-size: 30px; }
}

@media (prefers-reduced-motion: reduce) {
  .poker-card, .poker-qr, .poker-title, .poker-index, .poker-caption, .poker-meta { transition: none; }
}
`;

function Heart({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 21.5C5.5 16 2 12.4 2 8.3 2 5.3 4.3 3 7.2 3c1.9 0 3.7 1 4.8 2.7C13.100 4 14.900 3 16.800 3 19.700 3 22 5.300 22 8.300c0 4.100-3.500 7.700-10 13.200z" />
    </svg>
  );
}

function CornerIndex({ position }: { position: "top" | "bottom" }) {
  return (
    <span aria-hidden="true" className={`poker-index poker-index-${position} font-display-safe`}>
      A
      <Heart size={18} />
    </span>
  );
}

function QrPokerCard({ qrSrc }: { qrSrc: string }) {
  return (
    <div className="poker-wrap">
      <style>{CARD_CSS}</style>

      <div aria-hidden="true" className="poker-card poker-back poker-back-1" />
      <div aria-hidden="true" className="poker-card poker-back poker-back-2" />

      <div className="poker-card poker-front">
        <CornerIndex position="top" />

        <p className="poker-title font-title">Freya</p>

        <div className="poker-qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt="Código QR para descargar el APK de Freya"
            width={200}
            height={200}
          />
        </div>

        <p className="poker-caption">Escanea y juega</p>

        <div className="poker-meta">
          <span>APK v1.0 · Android</span>
        </div>

        <CornerIndex position="bottom" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);

  /* Progreso de salida del hero (0 → 1) para la transición de subida */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const h = hero.offsetHeight || 1;
      const p = Math.max(0, Math.min(1, window.scrollY / h));
      hero.style.setProperty("--hero-p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&color=5c1322&bgcolor=ffffff&data=${encodeURIComponent(
    APK_DOWNLOAD_URL
  )}`;

  return (
    <div className="w-full overflow-x-clip">
      <style>{MOTION_CSS}</style>

      {/* Hero principal: modelo y showcase pegados en la misma base + degradado en la división */}
      <section
        ref={heroRef}
        className="hero-stage relative z-10 w-full bg-white pb-0"
      >
        <div className="hero-content relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-0">
          <div className="pt-20 md:pt-28 pb-4 text-center">
            <h1 className="font-title text-6xl sm:text-8xl leading-[1.1]">
              El color de ser{" "}
              <em className="not-italic text-rouge">tú.</em>
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end translate-y-4 md:translate-y-7">
            <div className="lg:col-span-6 h-full relative flex flex-col justify-end items-center">
              <FloatingAccents layer="back" />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 bottom-2 top-20 rounded-full blur-3xl opacity-90 -z-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 22%, rgba(255, 255, 255, 0.96) 0%, rgba(255, 248, 248, 0.78) 18%, rgba(158, 27, 36, 0.48) 52%, rgba(92, 19, 34, 0.22) 72%, transparent 86%)",
                }}
              />
              <Image
                src="/images/model.png"
                alt="Modelo de belleza con labial y rubor"
                width={540}
                height={680}
                priority
                className="relative z-10 w-auto max-w-[540px] h-auto object-contain object-bottom select-none block"
              />

              <FloatingAccents layer="front" />
            </div>

            <div className="lg:col-span-6 h-full flex flex-col justify-end lg:-translate-y-24 [&>*]:mb-0 [&>*]:pb-0"
              style={{
                maskImage: "linear-gradient(to bottom, #000 calc(100% - 120px), rgba(0,0,0,0.55) calc(100% - 55px), transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, #000 calc(100% - 120px), rgba(0,0,0,0.55) calc(100% - 55px), transparent 100%)",
              }}
            >
              <DualMakeupShowcase />
            </div>
          </div>
        </div>

        {/* Fundido suave del hero hacia #f5efe6: termina dentro del hero para que no haya corte */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px z-30 h-28 md:h-40"
          style={{
            background:
              "linear-gradient(to bottom, rgba(245,239,230,0) 0%, rgba(245,239,230,0.04) 12%, rgba(245,239,230,0.13) 23%, rgba(245,239,230,0.28) 34%, rgba(245,239,230,0.48) 45%, rgba(245,239,230,0.68) 56%, rgba(245,239,230,0.84) 66%, rgba(245,239,230,0.94) 74%, rgba(245,239,230,0.99) 82%, rgba(245,239,230,1) 88%, rgba(245,239,230,1) 100%)",
          }}
        />
      </section>

      {/* Sección narrativa + Juego Solitario en #f5efe6 */}
      <div className="relative z-20 w-full bg-[#f5efe6]">
        <RosePaletteScrolly>
          {/* Paso 1: Filosofía */}
          <section className="min-h-screen max-w-7xl mx-auto px-6 md:px-12 flex items-center py-20">
            <div className="w-full lg:w-[42%] mr-auto space-y-6 bg-[#f5efe6]/90 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-6 lg:p-0 rounded-2xl">
              <Reveal>
                <p className="text-xs uppercase tracking-[0.16em] text-rouge">
                  01 · Filosofía Marea
                </p>
              </Reveal>
              <Reveal delay={120}>
                <h2 className="font-display-safe overflow-visible text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]">
                  Pensado para tu <ScriptWord>rutina real</ScriptWord>
                </h2>
              </Reveal>
              <Reveal delay={240}>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  Creamos fórmulas versátiles que se funden con tu piel sin reglas
                  rígidas: un toque suave para el día o capas más intensas cuando
                  cae la noche.
                </p>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
                {PILLARS.map((pillar, i) => (
                  <Reveal
                    key={pillar.number}
                    delay={360 + i * 140}
                    className="border-t border-ink/20 pt-3"
                  >
                    <span className="text-xs font-medium tracking-[0.16em] text-rouge">
                      {pillar.number}
                    </span>
                    <h3 className="text-base font-medium mt-1 mb-1">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {pillar.description}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Paso 2: Acabados y textura */}
          <section className="min-h-screen max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-end py-20">
            <div className="w-full lg:w-[42%] ml-auto space-y-6 bg-[#f5efe6]/90 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-6 lg:p-0 rounded-2xl">
              <Reveal direction="left">
                <p className="text-xs uppercase tracking-[0.16em] text-rouge">
                  02 · Acabados y textura
                </p>
              </Reveal>
              <Reveal direction="left" delay={120}>
                <h2 className="font-display-safe overflow-visible text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]">
                  Cada tono tiene <ScriptWord>su propia luz</ScriptWord>
                </h2>
              </Reveal>
              <Reveal direction="left" delay={240}>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  Desde matices pétalo hasta tonos vino profundos, cada pastilla está
                  prensada para difuminarse con facilidad y mantener su luminosidad.
                </p>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4">
                {FINISHES.map((item, i) => (
                  <Reveal
                    key={item.name}
                    direction="left"
                    delay={360 + i * 140}
                    className="border-t border-ink/20 pt-3"
                  >
                    <h3 className="text-base font-medium text-ink mt-1">
                      {item.name}
                    </h3>
                    <p className="text-xs text-muted mt-1.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Paso 3: Colección completa */}
          <section className="min-h-[85vh] max-w-7xl mx-auto px-6 md:px-12 flex items-center py-20">
            <div className="w-full lg:w-[42%] mr-auto space-y-6 bg-[#f5efe6]/90 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none p-6 lg:p-0 rounded-2xl">
              <Reveal>
                <p className="text-xs uppercase tracking-[0.16em] text-rouge">
                  03 · Colección completa
                </p>
              </Reveal>
              <Reveal delay={120}>
                <h2 className="font-display-safe overflow-visible text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]">
                  Encuentra tu <ScriptWord>combinación ideal</ScriptWord>
                </h2>
              </Reveal>
              <Reveal delay={240}>
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  Explora todos nuestros labiales, rubores y paletas diseñadas para
                  acompañarte en cada momento.
                </p>
              </Reveal>
              <Reveal delay={360}>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/productos"
                    className="inline-flex items-center gap-2 rounded-full bg-[#9e1b24] text-white px-6 py-3 text-sm hover:bg-[#5c1322] transition-colors"
                  >
                    Descubre el color <span aria-hidden="true">↗</span>
                  </Link>
                  <Link
                    href="/nosotros"
                    className="text-sm text-ink underline underline-offset-4 hover:text-rouge transition-colors"
                  >
                    Conoce más sobre nosotros
                  </Link>
                </div>
              </Reveal>
            </div>
          </section>
        </RosePaletteScrolly>

        {/* Sección del juego Solitario + QR para descargar el APK */}
        <section
          id="juego-solitario"
          className="max-w-7xl mx-auto px-6 md:px-12 pb-28 pt-8 border-t border-ink/10"
        >
          <div className="game-panel rounded-3xl bg-white border border-ink/10 p-8 md:p-14 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-5">
                <Reveal>
                  <p className="text-xs uppercase tracking-[0.16em] text-rouge">
                    04 · App Móvil &amp; Juego Solitario
                  </p>
                </Reveal>
                <Reveal delay={100}>
                  <h2 className="font-display-safe overflow-visible text-4xl sm:text-6xl font-medium tracking-tight leading-[1.05]">
                    Juega al <ScriptWord>Solitario</ScriptWord> en tu móvil
                  </h2>
                </Reveal>
                <Reveal delay={200}>
                  <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
                    Descarga la aplicación móvil para Android y disfruta el
                    clásico <strong>Solitario</strong> con una baraja inspirada en
                    la estética de la página y sincronizada vía API con los datos
                    del catálogo.
                  </p>
                </Reveal>

                <Reveal delay={280}>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <div className="game-chip rounded-xl border border-[#9e1b24]/25 bg-[#f5efe6] px-4 py-3 text-xs">
                      <span className="font-semibold text-rouge block">
                        ♥ Solitario Clásico
                      </span>
                      <span className="text-muted">
                        Baraja temática en tonos de la marca
                      </span>
                    </div>
                    <div className="game-chip rounded-xl border border-[#9e1b24]/25 bg-[#f5efe6] px-4 py-3 text-xs">
                      <span className="font-semibold text-rouge block">
                        ♦ Datos por API
                      </span>
                      <span className="text-muted">
                        Información sincronizada desde la web
                      </span>
                    </div>
                    <div className="game-chip rounded-xl border border-[#9e1b24]/25 bg-[#f5efe6] px-4 py-3 text-xs">
                      <span className="font-semibold text-rouge block">
                        ♠ APK Android
                      </span>
                      <span className="text-muted">
                        Descarga directa desde QR o enlace
                      </span>
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={360}>
                  <div className="flex flex-wrap items-center gap-4 pt-3">
                    <a
                      href={APK_DOWNLOAD_URL}
                      download="freya.apk"
                      className="game-button inline-flex items-center gap-2 rounded-full bg-[#9e1b24] text-white px-6 py-3 text-sm hover:bg-[#5c1322] transition-colors"
                    >
                      Descargar APK <span aria-hidden="true" className="game-arrow">↓</span>
                    </a>
                    <span className="text-xs text-muted">
                      Escanea el QR para descargar el APK en tu móvil →
                    </span>
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <Reveal direction="left" delay={200} className="w-full max-w-xs px-3">
                  <QrPokerCard qrSrc={qrImageSrc} />
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}