"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import type { Product } from "@/app/services/products";

interface PokerDeckGridProps {
  products: Product[];
}

/* ───────── Texturas (compartidas por cartas y modal) ───────── */
const paperTexture = {
  backgroundColor: "#fdfcf9",
  backgroundImage: `
    radial-gradient(ellipse at 20% 20%, rgba(255,255,255,0.92), transparent 60%),
    radial-gradient(ellipse at 80% 90%, rgba(165,125,90,0.045), transparent 60%),
    repeating-linear-gradient(0deg, rgba(100,70,40,0.01) 0px, transparent 1px, transparent 3px),
    linear-gradient(135deg, #fffefa 0%, #faf6ef 55%, #ffffff 100%)
  `,
};

const velvetTexture = {
  backgroundImage: `
    radial-gradient(ellipse at 20% 15%, rgba(196,18,24,0.6), transparent 45%),
    radial-gradient(ellipse at 80% 85%, rgba(28,0,0,0.7), transparent 50%),
    radial-gradient(ellipse at 50% 50%, #8a0707 0%, #4a0303 75%)
  `,
};

const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7"];
const SUITS = ["♥", "♦"];

/* Grano de papel sutil (ruido fractal) para que la carta se sienta impresa */
const PAPER_NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

/* ───────── Carta individual ───────── */
interface PokerCardProps {
  product: Product;
  rank: string;
  suit: string;
  active: boolean;
  onOpen: (product: Product) => void;
}

function PokerCard({ product, rank, suit, active, onOpen }: PokerCardProps) {
  const frameRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el || !active || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    el.style.transform = `rotateX(${(0.5 - y) * 9}deg) rotateY(${(x - 0.5) * 11}deg)`;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };

  const handleLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.transform = "rotateX(0deg) rotateY(0deg)";
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="group/card relative h-full w-full rounded-[1.4rem] overflow-hidden p-[11px] text-left transition-transform duration-300 ease-out [transform-style:preserve-3d]"
      style={{
        ...velvetTexture,
        boxShadow: active
          ? "0 34px 60px -14px rgba(45,0,0,0.55), 0 14px 26px rgba(45,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.14)"
          : "0 16px 32px rgba(45,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.12)",
      }}
    >
      {/* Textura exterior de terciopelo */}
      <div className="absolute inset-0 opacity-50 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.13),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(130deg,transparent_30%,rgba(0,0,0,0.18)_50%,transparent_75%)]" />
      </div>

      {/* Cinta decorativa */}
      <div className="absolute -left-12 bottom-12 w-48 h-5 rotate-[-35deg] bg-gradient-to-b from-[#d10f0f] via-[#8a0707] to-[#4a0303] shadow-lg opacity-90 pointer-events-none z-0" />

      {/* Papel de la carta */}
      <div
        className="relative z-10 h-full w-full rounded-[1.05rem] overflow-hidden border border-[#dfd2c2]/85 flex flex-col items-center justify-center px-6 py-12"
        style={{
          ...paperTexture,
          boxShadow:
            "0 5px 15px rgba(25,0,5,0.22), inset 0 0 18px rgba(130,85,48,0.035)",
        }}
      >
        {/* Marco interior fino */}
        <div className="absolute inset-[7px] rounded-[0.85rem] border border-[#b8957c]/30 pointer-events-none" />
        {/* Segundo filete, más fino, para dar efecto de impresión */}
        <div className="absolute inset-[11px] rounded-[0.7rem] border border-[#b8957c]/15 pointer-events-none" />

        {/* Grano de papel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-[0.08] mix-blend-multiply"
          style={{ backgroundImage: PAPER_NOISE }}
        />

        {/* Esquina superior izquierda */}
        <div className="absolute left-4 top-3.5 z-20 flex flex-col items-center leading-none text-[#8a0707]">
          <span className="font-serif text-xl font-bold">{rank}</span>
          <span className="text-lg mt-0.5">{suit}</span>
        </div>

        {/* Esquina inferior derecha invertida */}
        <div className="absolute right-4 bottom-3.5 z-20 flex flex-col items-center leading-none text-[#8a0707] rotate-180">
          <span className="font-serif text-xl font-bold">{rank}</span>
          <span className="text-lg mt-0.5">{suit}</span>
        </div>

        {/* Contenido central: solo el producto y su acción */}
        <div className="relative z-20 flex w-full flex-col items-center">
          <div className="flex h-44 w-44 sm:h-52 sm:w-52 items-center justify-center">
            <Image
              src={product.thumbnail ?? ""}
              alt={product.title}
              width={260}
              height={260}
              unoptimized
              draggable={false}
              className="h-full w-full object-contain drop-shadow-[0_14px_16px_rgba(92,19,34,0.26)] transition-transform duration-700 ease-out group-hover/card:scale-110"
            />
          </div>

          <button
            type="button"
            tabIndex={active ? 0 : -1}
            onClick={(e) => {
              e.stopPropagation();
              onOpen(product);
            }}
            aria-label={`Ver detalles de ${product.title}`}
            className={`btn-pop mt-6 rounded-full bg-[#a3122a] px-7 py-2.5 text-[11px] uppercase tracking-[0.2em] font-medium text-[#faf6f1] shadow-[0_8px_18px_-6px_rgba(163,18,42,0.55)] transition-all duration-300 hover:bg-[#2a0710] hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(42,7,16,0.7)] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c18a70] cursor-pointer ${
              active
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-2 pointer-events-none"
            }`}
          >
            Ver detalles
          </button>
        </div>

        {/* Brillo holográfico que sigue al cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 mix-blend-soft-light"
          style={{
            background:
              "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.75), transparent 45%)",
          }}
        />
      </div>
    </div>
  );
}

/* ───────── Carrusel + modal ───────── */
export default function PokerDeckGrid({ products }: PokerDeckGridProps) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [liked, setLiked] = useState(false);
  const [index, setIndex] = useState(0);
  const [edgeDir, setEdgeDir] = useState<-1 | 0 | 1>(0);
  const edgeSpeed = useRef(0);

  const startX = useRef<number | null>(null);
  const dragged = useRef(false);

  const total = products.length;

  const go = useCallback(
    (target: number) => {
      if (total === 0) return;
      setIndex(Math.min(total - 1, Math.max(0, target)));
    },
    [total]
  );

  /* Al mantener el mouse hacia un lado, el carrusel avanza solo (más cerca del borde = más rápido) */
  useEffect(() => {
    if (edgeDir === 0 || selected || total === 0) return;
    let timer = 0;
    const tick = () => {
      setIndex((prev) => Math.min(total - 1, Math.max(0, prev + edgeDir)));
      timer = window.setTimeout(tick, 950 - edgeSpeed.current * 480);
    };
    timer = window.setTimeout(tick, 120);
    return () => window.clearTimeout(timer);
  }, [edgeDir, selected, total]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
      }
    };

    if (selected) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selected]);

  const openProduct = (product: Product) => {
    setLiked(false);
    setSelected(product);
  };

  const closeProduct = () => {
    setSelected(null);
    setLiked(false);
  };

  /* Arrastre / swipe */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    dragged.current = false;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) {
      dragged.current = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || selected) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - rect.left) / rect.width;
    if (f > 0.68) {
      edgeSpeed.current = Math.min(1, (f - 0.68) / 0.32);
      setEdgeDir(1);
    } else if (f < 0.32) {
      edgeSpeed.current = Math.min(1, (0.32 - f) / 0.32);
      setEdgeDir(-1);
    } else {
      setEdgeDir(0);
    }
  };

  const onStageKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (selected) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };

  if (total === 0) {
    return (
      <p className="py-16 text-center text-sm text-[#927b6c]">
        Pronto tendremos nuevas cartas para ti.
      </p>
    );
  }

  const current = products[index];

  return (
    <>
      {/* CARRUSEL DE CARTAS REALISTAS */}
      <div className="relative">
        <div
          role="region"
          aria-roledescription="carrusel"
          aria-label="Mazo de productos"
          tabIndex={0}
          onKeyDown={onStageKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            startX.current = null;
          }}
          onPointerLeave={() => {
            startX.current = null;
            setEdgeDir(0);
          }}
          className="relative mx-auto h-[590px] sm:h-[740px] w-full overflow-visible select-none touch-pan-y focus:outline-none [--radius:900px] [--angle:15deg] sm:[--radius:1150px] sm:[--angle:11.5deg] lg:[--radius:1250px] lg:[--angle:11deg]"
        >
          {/* Resplandor ambiental detrás de la carta activa */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9e1b24]/10 blur-3xl"
          />

          {products.map((product, i) => {
            const d = i - index;
            const ad = Math.abs(d);
            const clamped = Math.max(-5, Math.min(5, d));
            const isActive = d === 0;

            return (
              <div
                key={product.id}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${total}`}
                aria-hidden={ad > 3}
                onClick={() => {
                  if (dragged.current) return;
                  if (!isActive) go(i);
                }}
                className={`absolute left-1/2 top-[70px] sm:top-[60px] aspect-[2.5/3.6] w-[250px] sm:w-[300px] transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150 ${
                  isActive ? "cursor-default" : "cursor-pointer"
                }`}
                style={{
                  /* El punto de giro queda muy por debajo de la carta: al rotar, las cartas recorren un arco */
                  transformOrigin: "50% var(--radius)",
                  transform: `translateX(-50%) rotate(calc(var(--angle) * ${clamped}))`,
                  zIndex: 30 - ad,
                  pointerEvents: ad > 3 ? "none" : "auto",
                }}
              >
                <div
                  className="h-full w-full [perspective:900px] transition-[transform,filter,opacity] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150"
                  style={{
                    transform: `translateY(${isActive ? -18 : 0}px) scale(${isActive ? 1.07 : 1})`,
                    opacity: ad <= 2 ? 1 : ad === 3 ? 0.55 : 0,
                    filter: isActive
                      ? "none"
                      : `brightness(${Math.max(0.55, 1 - ad * 0.09)}) saturate(0.85)`,
                  }}
                >
                  <PokerCard
                    product={product}
                    rank={RANKS[i % RANKS.length]}
                    suit={SUITS[i % SUITS.length]}
                    active={isActive}
                    onOpen={openProduct}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          Producto {index + 1} de {total}: {current.title}
        </p>
      </div>

      {/* MODAL ESTILO INSTAGRAM */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={closeProduct}
          className="fixed inset-0 z-50 bg-[#16050a]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[1.75rem] bg-[#faf6f1] border border-[#9e1b24]/15 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Cabecera */}
            <div className="px-4 py-3.5 flex items-center justify-between border-b border-[#5c1322]/10">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full p-[2px] bg-gradient-to-tr from-[#5c1322] via-[#9e1b24] to-[#e4a99b]">
                  <div className="h-full w-full rounded-full bg-[#faf6f1] flex items-center justify-center text-xs font-bold text-[#9e1b24]">
                    F
                  </div>
                </div>

                <div className="leading-tight">
                  <p className="text-xs font-semibold text-[#50151b]">
                    freya.beauty
                  </p>
                  <p className="text-[11px] text-[#927b6c]">
                    {selected.brand} · Edición Ritual
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeProduct}
                aria-label="Cerrar vista previa"
                className="h-8 w-8 rounded-full hover:bg-[#5c1322]/5 flex items-center justify-center text-[#50151b] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Imagen en el modal con Image y tamaño fijo */}
            <div
              onDoubleClick={() => setLiked(true)}
              className="relative w-full aspect-square bg-[#faf6ef] flex items-center justify-center p-6 select-none"
              style={paperTexture}
            >
              <Image
                src={selected.thumbnail ?? ""}
                alt={selected.title}
                width={288}
                height={288}
                unoptimized
                className="w-64 h-64 sm:w-72 sm:h-72 object-contain"
              />

              <span className="absolute bottom-3 right-3 rounded-full bg-white/85 backdrop-blur-sm border border-[#9e1b24]/10 px-3 py-1 text-[11px] font-medium text-[#5c1322]">
                ★ {selected.rating.toFixed(1)}
              </span>
            </div>

            {/* Acciones */}
            <div className="px-5 pt-3.5 pb-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  {/* Me gusta */}
                  <button
                    type="button"
                    onClick={() => setLiked((prev) => !prev)}
                    aria-label="Me gusta"
                    aria-pressed={liked}
                    className={`transition-all duration-200 active:scale-125 cursor-pointer ${
                      liked
                        ? "text-red-600"
                        : "text-[#50151b] hover:text-red-600"
                    }`}
                  >
                    <svg
                      width="23"
                      height="23"
                      viewBox="0 0 24 24"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  </button>

                  <span className="text-[10px] uppercase tracking-[0.15em] text-[#9e1b24] font-medium">
                    ♥ Carta seleccionada
                  </span>
                </div>

                <strong className="font-serif text-lg text-[#5c1322]">
                  ${selected.price.toFixed(2)}
                </strong>
              </div>

              {/* Descripción */}
              <p className="text-sm text-[#50151b] leading-relaxed">
                <span className="font-semibold mr-1.5">freya.beauty</span>
                <span className="font-medium text-[#9e1b24]">
                  {selected.title}
                </span>{" "}
                — {selected.description}
              </p>

              <div className="mt-4 pt-3 border-t border-[#5c1322]/10 flex items-center justify-between">
                <span className="text-[11px] text-[#927b6c]">
                  Doble clic para dar Me gusta
                </span>

                <button
                  type="button"
                  onClick={closeProduct}
                  className="rounded-full bg-[#8e1d2b] text-[#faf6f1] px-5 py-2 text-xs font-medium hover:bg-[#5c1322] transition-colors cursor-pointer"
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}