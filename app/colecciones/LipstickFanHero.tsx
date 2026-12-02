"use client";

// Las animaciones (clases `fx-*`) están definidas en page.tsx.

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";

const Lipstick3D = dynamic(() => import("./Lipstick3D"), {
  ssr: false,
});

interface LipstickShade {
  id: string;
  name: string;
  finish: string;
  price: number;
  rating: number;
  reviews: number;
  hex: string;
  badge?: string;
}

const LIPSTICK_SHADES: LipstickShade[] = [
  {
    id: "coral-peach",
    name: "Coral Durazno",
    finish: "Labial Mate Sedoso",
    price: 21.0,
    rating: 4.8,
    reviews: 32,
    hex: "#e35d44",
  },
  {
    id: "plum-berry",
    name: "Ciruela Profundo",
    finish: "Labial Mate Terciopelo",
    price: 22.0,
    rating: 4.9,
    reviews: 48,
    hex: "#6e1728",
  },
  {
    id: "ruby-iconic",
    name: "Rojo Rubí Icónico",
    finish: "Labial Cremoso Freya",
    price: 22.0,
    rating: 5.0,
    reviews: 84,
    hex: "#9e1b24",
    badge: "Favorito Freya",
  },
  {
    id: "pink-nude",
    name: "Rosa Pétalo Nude",
    finish: "Labial Cremoso Freya",
    price: 20.5,
    rating: 4.9,
    reviews: 51,
    hex: "#c98b88",
    badge: "Nuevo Tono",
  },
  {
    id: "warm-caramel",
    name: "Caramelo Cálido",
    finish: "Labial Satinado",
    price: 21.5,
    rating: 4.8,
    reviews: 29,
    hex: "#c49464",
    badge: "Edición Limitada",
  },
];

// Posición en abanico (reposo, solo escritorio): rotación, desplazamiento vertical y escala
const FAN = [
  { rot: -9, y: 32, scale: 0.93 },
  { rot: -4.5, y: 12, scale: 0.96 },
  { rot: 0, y: -8, scale: 1 },
  { rot: 4.5, y: 12, scale: 0.96 },
  { rot: 9, y: 32, scale: 0.93 },
];

/** Cuánto se desliza el carrusel (px) con el mouse aunque las tarjetas quepan completas. */
const DRIFT = 60;

const TITLE_WORDS = ["Belleza", "que", "va", "más", "allá"];

/** Destellos decorativos que parpadean detrás del título. */
const HERO_SPARKS = [
  { x: "8%", y: "16%", s: 18, d: 0, c: "#ffd27a" },
  { x: "18%", y: "34%", s: 10, d: 0.8, c: "#ffffff" },
  { x: "86%", y: "14%", s: 22, d: 0.4, c: "#ff9d8a" },
  { x: "92%", y: "38%", s: 12, d: 1.4, c: "#ffd27a" },
  { x: "74%", y: "26%", s: 9, d: 2.1, c: "#ffffff" },
  { x: "28%", y: "10%", s: 12, d: 1.1, c: "#ffb5c8" },
  { x: "62%", y: "9%", s: 14, d: 1.8, c: "#ffffff" },
];

const BURST_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

/* ------------------------------------------------------------------ */
/* Utilidades                                                         */
/* ------------------------------------------------------------------ */

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <div className="flex items-center gap-1.5 text-[10px] text-[#5c1322]">
      <span className="relative inline-block whitespace-nowrap leading-none tracking-[0.12em] text-[#e5d8c8]">
        ★★★★★
        {/* las estrellas se "llenan" al aparecer la tarjeta */}
        <span
          className="fx-grow-w absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-[#9e1b24]"
          style={{ width: `${(rating / 5) * 100}%` }}
        >
          ★★★★★
        </span>
      </span>
      <span className="font-semibold tabular-nums">{rating.toFixed(1)}</span>
      <span className="text-ink/50">({reviews})</span>
    </div>
  );
}

/** Ráfaga de destellos que sale del labial al seleccionar una tarjeta. */
function SparkleBurst({ color }: { color: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-0 w-0"
    >
      {BURST_RAYS.map((deg, i) => (
        <span
          key={deg}
          className="fx-burst absolute left-0 top-0 -ml-1 -mt-1 block text-[12px] leading-none"
          style={
            {
              "--a": `${deg}deg`,
              color,
              animationDelay: `${i * 22}ms`,
            } as CSSProperties
          }
        >
          ✦
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tarjeta                                                            */
/* ------------------------------------------------------------------ */

function ShadeCard({
  shade,
  idx,
  hovered,
  isActive,
  isDesktop,
  onSelect,
  onHover,
  onLeave,
}: {
  shade: LipstickShade;
  idx: number;
  hovered: number | null;
  isActive: boolean;
  isDesktop: boolean;
  onSelect: (i: number) => void;
  onHover: (i: number) => void;
  onLeave: () => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, lx: 0, ly: 0 });

  const fan = isDesktop ? FAN[idx] : { rot: 0, y: 0, scale: 1 };

  // Efecto "dock": la tarjeta bajo el cursor crece, las vecinas ceden un poco.
  const dist = hovered === null ? null : Math.abs(hovered - idx);
  const scale =
    dist === null
      ? fan.scale
      : dist === 0
      ? 1.12
      : dist === 1
      ? fan.scale * 1.02
      : fan.scale * 0.96;
  const y = dist === 0 ? fan.y - 26 : fan.y;
  const rot = dist === 0 ? 0 : fan.rot;

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    onHover(idx);
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({
      rx: -py * 10,
      ry: px * 12,
      gx: (px + 0.5) * 100,
      gy: (py + 0.5) * 100,
      lx: px,
      ly: py,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 30, lx: 0, ly: 0 });

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(idx);
    }
  };

  return (
    <div
      className="fx-card-in relative shrink-0"
      style={{
        zIndex: dist === 0 ? 30 : isActive ? 20 : 10,
        animationDelay: `${idx * 110}ms`,
      }}
    >
      {/* Flotación suave en reposo (se pausa mientras el mouse está sobre el carrusel) */}
      <div
        className="fx-bob"
        style={{
          animationDelay: `${idx * -1.1}s`,
          animationPlayState: hovered === null ? "running" : "paused",
        }}
      >
        {/* Capa 1: abanico + escala/elevación, con rebote suave */}
        <div
          className="will-change-transform transition-transform duration-[650ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none"
          style={{
            transform: `translateY(${y}px) scale(${scale}) rotate(${rot}deg)`,
          }}
        >
          {/* Capa 2: inclinación 3D que sigue al cursor */}
          <div
            className="group [perspective:900px]"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") onHover(idx);
            }}
            onPointerMove={handleMove}
            onPointerLeave={() => {
              resetTilt();
              onLeave();
            }}
            onFocus={() => onHover(idx)}
            onBlur={() => {
              resetTilt();
              onLeave();
            }}
          >
            <div
              role="button"
              tabIndex={0}
              aria-pressed={isActive}
              aria-label={`${shade.finish} ${shade.name}`}
              onClick={() => onSelect(idx)}
              onKeyDown={onKeyDown}
              className="block w-[15rem] cursor-pointer outline-none [transform-style:preserve-3d] transition-transform duration-150 ease-out motion-reduce:transition-none sm:w-[16rem]"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <article
                className={`relative overflow-hidden rounded-2xl p-4 text-[#161826] ring-1 transition-shadow duration-500 ${
                  isActive
                    ? "shadow-[0_6px_12px_rgba(60,20,20,0.12),0_34px_56px_-18px_rgba(60,20,20,0.55)] ring-[#9e1b24]/35"
                    : "shadow-[0_2px_6px_rgba(60,20,20,0.1),0_18px_36px_-16px_rgba(60,20,20,0.45)] ring-black/5 group-hover:shadow-[0_6px_12px_rgba(60,20,20,0.12),0_36px_56px_-20px_rgba(60,20,20,0.55)]"
                }`}
                // Degradado en TODO el fondo de la tarjeta, teñido con el tono del labial
                style={{
                  background: `linear-gradient(168deg, ${shade.hex}3d 0%, #fdf6ef 38%, #ffffff 66%, ${shade.hex}26 100%)`,
                }}
              >
                {/* resplandor del tono detrás del labial */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute -top-8 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full opacity-30 blur-3xl transition-opacity duration-500 group-hover:opacity-60"
                  style={{ backgroundColor: shade.hex }}
                />

                {/* barrido de brillo al pasar el mouse */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-[left,opacity] duration-[900ms] ease-out group-hover:left-[130%] group-hover:opacity-100"
                />

                {/* Etiqueta superior opcional */}
                <div className="relative flex h-6 items-center justify-between">
                  {shade.badge ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5c1322]/15 bg-[#faf6f1]/90 px-2.5 py-0.5 text-[10px] font-medium text-[#5c1322]">
                      <span className="relative flex h-1.5 w-1.5">
                        <span
                          aria-hidden
                          className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none"
                          style={{ backgroundColor: shade.hex }}
                        />
                        <span
                          aria-hidden
                          className="relative inline-flex h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: shade.hex }}
                        />
                      </span>
                      {shade.badge}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span
                    aria-hidden
                    className="text-[10px] font-medium tabular-nums tracking-widest text-ink/30"
                  >
                    0{idx + 1}
                  </span>
                </div>

                {/* Escenario del labial */}
                <div
                  className="relative mt-2 flex h-56 w-full items-center justify-center overflow-hidden rounded-xl pb-2 pt-3 ring-1 ring-white/60"
                  style={{
                    background: `linear-gradient(180deg, rgba(255,250,245,0.85) 0%, ${shade.hex}33 100%)`,
                  }}
                >
                  {/* sombra de contacto */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute bottom-3 left-1/2 h-3 w-24 -translate-x-1/2 rounded-full bg-black/25 blur-md transition-all duration-500 group-hover:w-28 group-hover:bg-black/30"
                  />

                  {/* Modelo 3D del labial: el color de la bala cambia según el tono */}
                  <Lipstick3D
                    hex={shade.hex}
                    finish={shade.finish}
                    active={isActive}
                    hovered={dist === 0}
                    look={{ x: tilt.lx, y: tilt.ly }}
                  />

                  {/* destellos al seleccionar */}
                  {isActive && <SparkleBurst color={shade.hex} />}

                  {/* brillo que sigue al cursor */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.55), transparent 55%)`,
                    }}
                  />
                </div>

                {/* Selector de tonos en puntos (visible en la tarjeta activa) */}
                {isActive && (
                  <div
                    className="mb-1 mt-3 flex items-center justify-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {LIPSTICK_SHADES.map((dot, dotIdx) => (
                      <button
                        key={dot.id}
                        type="button"
                        onClick={() => onSelect(dotIdx)}
                        aria-label={`Seleccionar tono ${dot.name}`}
                        className={`fx-pop h-3.5 w-3.5 cursor-pointer rounded-full transition-transform ${
                          dotIdx === idx
                            ? "scale-110 ring-2 ring-[#5c1322] ring-offset-1"
                            : "opacity-80 hover:scale-125 hover:opacity-100"
                        }`}
                        style={{
                          backgroundColor: dot.hex,
                          animationDelay: `${dotIdx * 60}ms`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Estrellas, nombre, tono y precio */}
                <div className="relative mt-3 text-left">
                  <Stars rating={shade.rating} reviews={shade.reviews} />
                  <p className="mt-1.5 text-xs font-semibold text-ink">
                    {shade.finish}
                  </p>
                  <div className="mt-0.5 flex items-end justify-between gap-3">
                    <p className="font-editorial-accent text-xl leading-tight text-[#5c1322]">
                      {shade.name}
                    </p>
                    <p className="shrink-0 text-sm font-semibold tabular-nums text-[#9e1b24]">
                      ${shade.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Botón Quick Shop en la tarjeta destacada */}
                {isActive && (
                  <Link
                    href="/productos"
                    onClick={(e) => e.stopPropagation()}
                    className="fx-btn group/btn relative mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#5c1322] py-2 text-[11px] font-medium text-[#faf6f1] hover:bg-[#9e1b24]"
                  >
                    Compra rápida
                    <span
                      aria-hidden
                      className="inline-block transition-transform duration-300 group-hover/btn:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                )}
              </article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

export default function LipstickFanHero() {
  const [activeIndex, setActiveIndex] = useState(2); // Inicia en el tono central (Rojo Rubí)
  const [hovered, setHovered] = useState<number | null>(null);
  const isDesktop = useIsDesktop();

  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Carrusel: las tarjetas se desplazan con el movimiento del mouse.
  useEffect(() => {
    const el = scrollerRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const centerScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      if (max > 0) el.scrollLeft = max / 2;
    };
    centerScroll();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0; // -1 … 1 según la posición del mouse
    let current = 0;
    let raf = 0;

    const tick = () => {
      current += (target - current) * 0.08;
      const max = el.scrollWidth - el.clientWidth;
      if (max > 0) el.scrollLeft = ((current + 1) / 2) * max;
      track.style.transform = `translate3d(${-current * DRIFT}px,0,0)`;
      if (Math.abs(target - current) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduce) return;
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target = Math.max(-1, Math.min(1, x * 1.1));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", onMove);
    window.addEventListener("resize", centerScroll);
    return () => {
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", centerScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="relative w-full overflow-hidden bg-[#d8cfc8] text-[#faf6f1]">
      {/* Imagen de fondo envolvente de la modelo */}
      <div className="absolute inset-0">
        <Image
          src="/images/modelo3.jpg?v=3"
          alt="Modelo Freya Beauty — Colección Labiales"
          fill
          unoptimized
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
        {/* Degradados editoriales para legibilidad del texto y transición suave abajo */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a090d]/45 via-[#1a090d]/25 to-[#faf6f1]/95" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#faf6f1] via-[#faf6f1]/80 to-transparent" />
      </div>

      {/* Atmósfera: luces de color a la deriva + destellos que parpadean */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
      >
        <div className="fx-drift absolute -left-24 top-8 h-80 w-80 rounded-full bg-[#e35d44]/30 blur-3xl" />
        <div className="fx-drift-rev absolute -right-20 top-28 h-80 w-80 rounded-full bg-[#ffb35c]/25 blur-3xl" />
        <div className="fx-drift absolute left-1/3 top-[30rem] h-72 w-72 rounded-full bg-[#ff7fa6]/15 blur-3xl" />
        {HERO_SPARKS.map((s, i) => (
          <span
            key={i}
            className="fx-twinkle absolute leading-none"
            style={{
              left: s.x,
              top: s.y,
              fontSize: s.s,
              color: s.c,
              animationDelay: `${s.d}s`,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      {/* Contenido superior */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-24 sm:pt-32 pb-20 flex flex-col items-center text-center">
        <h1 className="max-w-2xl text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight leading-[1.1]">
          {TITLE_WORDS.map((word, i) => (
            <Fragment key={word}>
              {" "}
              <span
                className="fx-title-base fx-rise inline-block"
                style={{ animationDelay: `${0.1 + i * 0.09}s` }}
              >
                {word}
              </span>
            </Fragment>
          ))}{" "}
          <span
            className="fx-rise relative inline-block"
            style={{ animationDelay: `${0.1 + TITLE_WORDS.length * 0.09}s` }}
          >
            <span
              className="fx-gradient-text font-editorial-accent font-normal text-5xl sm:text-6xl md:text-7xl"
              style={{ color: "#920d0d", textShadow: "none" }}
            >
              de la piel...
            </span>
            {/* subrayado que se dibuja solo */}
            <svg
              aria-hidden
              viewBox="0 0 220 14"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full overflow-visible"
            >
              <defs>
                <linearGradient id="fx-underline" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#860a0a" />
                </linearGradient>
              </defs>
              <path
                d="M3 9 C 38 2, 62 13, 104 7 S 178 2, 217 8"
                pathLength={1}
                fill="none"
                stroke="#ca1010"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="fx-draw"
              />
            </svg>
          </span>
        </h1>

        {/* Botones pill */}
        <div
          className="fx-rise mt-7 flex flex-wrap items-center justify-center gap-3.5"
          style={{ animationDelay: "0.9s" }}
        >
          <a
            href="#coleccion-3d"
            className="fx-btn rounded-md bg-[#faf6f1] text-[#5c1322] px-6 py-2.5 text-xs sm:text-sm font-medium shadow-sm hover:bg-white"
          >
            Más vendidos
          </a>
          <Link
            href="/productos"
            className="fx-btn rounded-md bg-[#faf6f1]/90 backdrop-blur-md text-[#5c1322] px-6 py-2.5 text-xs sm:text-sm font-medium shadow-sm hover:bg-white"
          >
            Selección Editorial
          </Link>
        </div>

        {/* Subtítulo previo al carrusel */}
        <div
          className="fx-rise mt-20 sm:mt-28"
          style={{ animationDelay: "1.1s" }}
        >
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#faf6f1]/90 font-medium drop-shadow-sm">
            Tus favoritos
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-4xl font-normal tracking-tight text-[#faf6f1] drop-shadow-sm">
            Amados por ti
          </h2>
        </div>

        {/* Carrusel de 5 tarjetas: se mueve con el mouse (y con el dedo en móvil) */}
        <div className="mt-4 w-screen max-w-none">
          <div
            ref={scrollerRef}
            className="overflow-x-auto overscroll-x-contain py-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
            onPointerLeave={() => setHovered(null)}
          >
            <div
              ref={trackRef}
              className="mx-auto flex w-max items-center gap-5 px-[6vw] will-change-transform lg:gap-4"
            >
              {LIPSTICK_SHADES.map((shade, idx) => (
                <ShadeCard
                  key={shade.id}
                  shade={shade}
                  idx={idx}
                  hovered={hovered}
                  isActive={idx === activeIndex}
                  isDesktop={isDesktop}
                  onSelect={setActiveIndex}
                  onHover={setHovered}
                  onLeave={() => setHovered(null)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Botón "Ver todos" debajo del carrusel */}
        <Link
          href="/productos"
          className="fx-btn mt-6 inline-flex items-center justify-center rounded-md bg-white border border-[#5c1322]/15 px-6 py-2 text-xs font-medium text-[#5c1322] shadow-sm hover:bg-[#9e1b24] hover:text-[#faf6f1]"
        >
          Ver todos
        </Link>
      </div>
    </section>
  );
}