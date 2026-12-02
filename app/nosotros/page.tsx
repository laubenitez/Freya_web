"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { Grand_Hotel } from "next/font/google";

/* ────────────────────────────────────────────────────────────
   TIPOGRAFÍA
   · Script: Grand Hotel (la de "seda real" en tu página de colecciones)
   · Sans: se hereda de tu layout (font-family: inherit), es decir, la
     misma letra de "Crema Facial" y del texto del producto.
──────────────────────────────────────────────────────────── */
const grandHotel = Grand_Hotel({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-grand",
});

/* ────────────────────────────────────────────────────────────
   CONFIG
──────────────────────────────────────────────────────────── */
/** Si tienes la foto de la reina sin fondo: "/images/queen.png" */
const QUEEN_IMG: string | null = null;

const SLAM_ON = 0.88; // progreso de scroll donde se dispara la caída
const SLAM_OFF = 0.85; // histéresis al volver hacia arriba
const UP = 90; // vh que sube la reina antes de caer

const BOARD_CARDS = [
  { rank: "Q", suit: "♥", x: -450, y: 250, rot: -24, ox: -900, oy: 320, spin: -90, bx: -150, by: 110, br: -34 },
  { rank: "A", suit: "♠", x: 430, y: 190, rot: 19, ox: 900, oy: 260, spin: 80, bx: 170, by: 80, br: 28 },
  { rank: "K", suit: "♦", x: -600, y: -130, rot: -9, ox: -1000, oy: -200, spin: -60, bx: -190, by: -60, br: -22 },
  { rank: "", suit: "back", x: 560, y: -180, rot: 28, ox: 1000, oy: -240, spin: 70, bx: 160, by: -90, br: 30 },
];

const CHAPTERS = [
  {
    n: "01",
    k: "El origen",
    title: "Freya, la diosa de la",
    accent: "belleza",
    body: "En la mitología nórdica, Freya es la diosa del amor y la belleza, pero también de la fuerza, la libertad y el destino propio. Nunca fue un adorno: decidía a quién acompañar, cuándo luchar y cómo brillar.",
    specs: [
      ["Origen", "Mitología nórdica."],
      ["Esencia", "Belleza con poder propio."],
    ],
  },
  {
    n: "02",
    k: "El juego",
    title: "Una reina en cada",
    accent: "jugada",
    body: "Tomamos dos mundos donde nadie regala nada: el ajedrez y el póker. En uno, la reina domina todo el tablero; en el otro, gana quien lee la mesa. Así entendemos la belleza: estrategia, intuición y decisión.",
    specs: [
      ["Ajedrez", "La pieza que se mueve sin límites."],
      ["Póker", "Cartas sobre la mesa, sin bluff."],
    ],
  },
  {
    n: "03",
    k: "Nuestra promesa",
    title: "Para mujeres que",
    accent: "eligen",
    body: "Creamos maquillaje para quienes se sienten dueñas de su imagen: tonos que realzan lo que ya eres y una experiencia que se siente como un ritual propio, no como una obligación.",
    specs: [
      ["Tonos", "Rosa, malva, terracota, rubí y vino."],
      ["Enfoque", "Empoderamiento real."],
    ],
  },
];

/* ────────────────────────────────────────────────────────────
   UTILIDADES
──────────────────────────────────────────────────────────── */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
/** redondeo estable: evita diferencias de última cifra entre servidor y navegador */
const rd = (n: number, d = 2) => Number(n.toFixed(d));
/** sube entre a→b, se sostiene, baja entre c→d */
const win = (p: number, a: number, b: number, c: number, d: number) =>
  ease(seg(p, a, b)) * (1 - ease(seg(p, c, d)));

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ────────────────────────────────────────────────────────────
   REINA (cerámica negra brillante, luz de contorno rosa)
──────────────────────────────────────────────────────────── */
function QueenGraphic({ id, sheen = false }: { id: string; sheen?: boolean }) {
  const u = (n: string) => `url(#${id}-${n})`;
  return (
    <>
      <defs>
        <linearGradient
          id={`${id}-body`}
          x1="0"
          x2="1"
          y1="0"
          y2="0"
          {...(sheen ? { "data-sheen": "" } : {})}
        >
          <stop offset="0" stopColor="#030303" />
          <stop offset="0.14" stopColor="#141416" />
          <stop offset="0.27" stopColor="#4d4d54" />
          <stop offset="0.35" stopColor="#1a1a1d" />
          <stop offset="0.58" stopColor="#050505" />
          <stop offset="0.82" stopColor="#0b0b0c" />
          <stop offset="0.93" stopColor="#3b1822" />
          <stop offset="1" stopColor="#100508" />
        </linearGradient>
        <radialGradient id={`${id}-ball`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#7a7a82" />
          <stop offset="0.35" stopColor="#1a1a1d" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <linearGradient id={`${id}-spec`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* base */}
      <rect x="26" y="460" width="148" height="18" rx="9" fill={u("body")} />
      <path d="M50 380 C28 394 26 436 36 454 C46 470 154 470 164 454 C174 436 172 394 150 380 Z" fill={u("body")} />
      <rect x="42" y="368" width="116" height="16" rx="8" fill={u("body")} />
      {/* cuerpo */}
      <path d="M78 150 C82 220 76 300 58 372 L142 372 C124 300 118 220 122 150 Z" fill={u("body")} />
      {/* collarines */}
      <rect x="48" y="134" width="104" height="18" rx="9" fill={u("body")} />
      <rect x="58" y="122" width="84" height="12" rx="6" fill={u("body")} />
      <rect x="64" y="112" width="72" height="10" rx="5" fill={u("body")} />
      {/* corona */}
      <path
        d="M48 54 C58 64 64 70 72 64 C80 58 86 67 92 62 C96 58 104 58 108 62 C114 67 120 58 128 64 C136 70 142 64 152 54 C150 84 142 104 136 114 L64 114 C58 104 50 84 48 54 Z"
        fill={u("body")}
      />
      <circle cx="100" cy="30" r="17" fill={u("ball")} />
      <path d="M84 52 C90 44 110 44 116 52 L112 60 L88 60 Z" fill={u("body")} />

      {/* brillos especulares */}
      <ellipse cx="93" cy="23" rx="5" ry="3" fill="#fff" opacity="0.85" filter={u("soft")} />
      <path d="M60 70 C62 86 66 100 70 110" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.55" filter={u("soft")} />
      <path d="M90 160 C88 230 82 300 72 362" stroke={u("spec")} strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.7" filter={u("soft")} />
      <ellipse cx="68" cy="416" rx="24" ry="7" transform="rotate(-22 68 416)" fill="#fff" opacity="0.35" filter={u("soft")} />
      <path d="M52 140 C70 136 130 136 148 140" stroke="#fff" strokeWidth="2" fill="none" opacity="0.3" filter={u("soft")} />

      {/* luz de contorno rosa */}
      <path d="M124 156 C122 230 130 300 144 368" stroke="#e28b96" strokeWidth="2.5" fill="none" opacity="0.4" filter={u("soft")} />
      <path d="M164 400 C170 420 168 442 158 456" stroke="#e28b96" strokeWidth="2.5" fill="none" opacity="0.4" filter={u("soft")} />
      <path d="M146 62 C148 84 142 100 136 112" stroke="#e28b96" strokeWidth="2" fill="none" opacity="0.4" filter={u("soft")} />
    </>
  );
}

function QueenDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <symbol id="freya-queen" viewBox="0 0 200 490">
        <QueenGraphic id="q" />
      </symbol>
    </svg>
  );
}

/** Instancia ligera (lluvia y reflejo) */
function QueenUse() {
  if (QUEEN_IMG) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={QUEEN_IMG} alt="" draggable={false} style={{ height: "100%", width: "100%", objectFit: "contain" }} />;
  }
  return (
    <svg viewBox="0 0 200 490" width="100%" height="100%" aria-hidden="true">
      <use href="#freya-queen" width="200" height="490" />
    </svg>
  );
}

/** Reina principal: degradados propios para poder mover la luz con el scroll */
function HeroQueen() {
  if (QUEEN_IMG) return <QueenUse />;
  return (
    <svg viewBox="0 0 200 490" width="100%" height="100%" aria-hidden="true">
      <QueenGraphic id="m" sheen />
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
   PÁGINA
──────────────────────────────────────────────────────────── */
export default function NosotrosPage() {
  const journeyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const rain = useMemo(() => {
    const r = mulberry32(11);
    return Array.from({ length: 28 }, (_, i) => {
      const depth = r();
      const size = 90 + depth * 270;
      return {
        id: i,
        x: 2 + r() * 96,
        size,
        delay: r() * 2.2,
        dur: 3.4 - depth * 1.5 + r() * 0.7,
        r0: (r() - 0.5) * 70,
        r1: (r() - 0.5) * 260,
        spin: (r() - 0.5) * 720,
        drift: (r() - 0.5) * 14,
        blur: depth > 0.82 ? (depth - 0.8) * 22 : depth < 0.22 ? 1.6 : 0,
        bright: 0.5 + depth * 0.5,
        z: Math.round(depth * 10),
        shadow: depth > 0.5,
      };
    });
  }, []);

  const sparkles = useMemo(() => {
    const r = mulberry32(5);
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      left: r() * 100,
      top: r() * 100,
      delay: r() * 5,
      size: 8 + r() * 14,
      glyph: i % 4 === 0 ? ["♠", "♥", "♦", "♣"][Math.floor(r() * 4)] : "✦",
    }));
  }, []);

  const dust = useMemo(() => {
    const r = mulberry32(23);
    return Array.from({ length: 26 }, (_, i) => {
      const a = r() * Math.PI * 2;
      const d = 140 + r() * 420;
      return {
        id: i,
        dx: rd(Math.cos(a) * d, 1),
        dy: rd(-Math.abs(Math.sin(a)) * d * 0.5 - 12, 1),
        size: rd(18 + r() * 42, 1),
        delay: rd(r() * 0.12, 3),
        warm: i % 3 === 0,
      };
    });
  }, []);

  /* ── scroll: toda la sección es una sola escena fija ── */
  useEffect(() => {
    const section = journeyRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gradients = Array.from(stage.querySelectorAll<SVGLinearGradientElement>("[data-sheen]"));
    const set = (k: string, v: number) => stage.style.setProperty(k, v.toFixed(4));
    let slam = false;
    let raf = 0;

    const apply = (p: number) => {
      const rise = reduce ? 0 : ease(seg(p, 0.78, 0.88));
      const push = win(p, 0.36, 0.45, 0.55, 0.64); // acercamiento a la corona
      const hover = -3 - (UP - 3) * rise;

      set("--p", p);
      set("--qy", hover + 18 * push);
      set("--qs", 1 + 0.42 * push);
      set("--qr", Math.sin(p * 16) * 2.4 * (1 - rise));
      set("--board", ease(seg(p, 0.04, 0.16)));
      set("--void", ease(seg(p, 0, 0.3)));
      set("--ht", 1 - ease(seg(p, 0.02, 0.1)));
      set("--c1", win(p, 0.12, 0.18, 0.3, 0.36));
      set("--c2", win(p, 0.38, 0.44, 0.54, 0.6));
      set("--c3", win(p, 0.63, 0.69, 0.76, 0.82));
      set("--deal", ease(seg(p, 0.36, 0.5)));

      const lift = clamp((-hover - 3) / 17);
      set("--refl", 1 - lift);
      set("--sh", 0.95 - 0.65 * lift);
      set("--shop", 0.7 * (1 - lift));

      const dx = Math.sin(p * 9) * 0.09;
      gradients.forEach((g) => g.setAttribute("gradientTransform", `translate(${dx.toFixed(3)} 0)`));

      if (!reduce) {
        const next = slam ? p >= SLAM_OFF : p >= SLAM_ON;
        if (next !== slam) {
          slam = next;
          stage.classList.toggle("is-slam", slam);
          if (slam && typeof navigator.vibrate === "function") {
            window.setTimeout(() => navigator.vibrate([40, 30, 22]), 880);
          }
        }
      }
    };

    const update = () => {
      raf = 0;
      const total = section.offsetHeight - window.innerHeight;
      const top = section.getBoundingClientRect().top;
      apply(clamp(-top / Math.max(total, 1)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onMove = (e: ReactMouseEvent<HTMLElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.setProperty("--mx", `${x * 16}deg`);
    el.style.setProperty("--my", `${-y * 8}deg`);
  };

  return (
    <main className={`fr-root ${grandHotel.variable}`}>
      <style>{css}</style>
      <QueenDefs />
      <div className="fr-grain" aria-hidden="true" />

      <section ref={journeyRef} className="fr-journey" aria-label="Nosotros · Freya">
        <div ref={stageRef} className="fr-stage" onMouseMove={onMove}>
          {/* ambiente */}
          <div className="fr-bg" aria-hidden="true" />
          <div className="fr-void" aria-hidden="true" />
          <div className="fr-spot" aria-hidden="true" />
          <div className="fr-sparkles" aria-hidden="true">
            {sparkles.map((s) => (
              <span
                key={s.id}
                className="fr-sparkle"
                style={{ left: `${s.left}%`, top: `${s.top}%`, fontSize: s.size, animationDelay: `${3.6 + s.delay}s` }}
              >
                {s.glyph}
              </span>
            ))}
          </div>

          {/* ═════ MUNDO (tiembla en el impacto) ═════ */}
          <div className="fr-world">
            {/* tablero de ajedrez */}
            <div className="fr-board" aria-hidden="true">
              <div className="fr-squares" />
              <div className="fr-sheen" />
              <div className="fr-crater" />
              <i className="fr-wave" />
              <i className="fr-wave fr-wave-2" />
              <i className="fr-wave fr-wave-3" />

              <svg className="fr-cracks" viewBox="0 0 1200 1200">
                {[
                  "M600 600 L560 540 L575 480 L520 420 L540 350 L480 280 L495 200 L450 120",
                  "M600 600 L660 560 L650 500 L720 450 L700 380 L770 320 L760 240",
                  "M600 600 L690 620 L740 580 L820 600 L870 540 L950 560",
                  "M600 600 L700 660 L690 740 L780 790 L770 880 L850 930",
                  "M600 600 L540 680 L560 760 L490 820 L500 900 L430 960",
                  "M600 600 L500 620 L450 580 L370 610 L320 560 L240 580",
                  "M540 350 L600 330 L620 280",
                  "M720 450 L790 460 L830 420",
                  "M690 740 L640 790 L650 850",
                ].map((d, i) => (
                  <path key={i} d={d} pathLength={1} style={{ animationDelay: `${0.88 + i * 0.015}s` }} />
                ))}
              </svg>

              {BOARD_CARDS.map((c, i) => (
                <div
                  key={i}
                  className={`fr-pcard ${c.suit === "back" ? "is-back" : ""}`}
                  style={
                    {
                      "--x": c.x,
                      "--y": c.y,
                      "--rot": `${c.rot}deg`,
                      "--ox": `${c.ox}px`,
                      "--oy": `${c.oy}px`,
                      "--spin": `${c.spin}deg`,
                      "--bx": `${c.bx}px`,
                      "--by": `${c.by}px`,
                      "--br": `${c.br}deg`,
                    } as CSSProperties
                  }
                >
                  {c.suit !== "back" && (
                    <>
                      <span className="fr-pc fr-pc-tl">
                        {c.rank}
                        <small>{c.suit}</small>
                      </span>
                      <span className="fr-pc fr-pc-br">
                        {c.rank}
                        <small>{c.suit}</small>
                      </span>
                      <span className={`fr-pc-big ${c.suit === "♠" ? "" : "is-red"}`}>{c.suit}</span>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="fr-glow" aria-hidden="true" />
            <div className="fr-shadow" aria-hidden="true" />

            {/* fichas de póker */}
            <div className="fr-chips" aria-hidden="true">
              <div className="fr-stack fr-stack-a">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i key={i} className="fr-chip" style={{ "--i": i, "--c": i % 2 ? "#e28b96" : "#9e1b24", "--cd": i % 2 ? "#b3606c" : "#5c1322" } as CSSProperties} />
                ))}
              </div>
              <div className="fr-stack fr-stack-b">
                {[0, 1, 2].map((i) => (
                  <i key={i} className="fr-chip" style={{ "--i": i, "--c": i % 2 ? "#c96f74" : "#5c1322", "--cd": i % 2 ? "#8f4549" : "#2a0710" } as CSSProperties} />
                ))}
              </div>
            </div>

            {/* reina protagonista */}
            <div className="fr-qpos">
              <div className="fr-qslam">
                <div className="fr-land">
                  <div className="fr-tilt">
                    <div className="fr-float">
                      <HeroQueen />
                      <div className="fr-refl" aria-hidden="true">
                        <QueenUse />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* polvo del impacto */}
            <div className="fr-dust" aria-hidden="true">
              {dust.map((d) => (
                <i
                  key={d.id}
                  className={`fr-puff ${d.warm ? "is-warm" : ""}`}
                  style={
                    {
                      "--dx": `${d.dx}px`,
                      "--dy": `${d.dy}px`,
                      width: `${d.size}px`,
                      height: `${d.size}px`,
                      marginLeft: `${rd(-d.size / 2, 2)}px`,
                      animationDelay: `${rd(0.88 + d.delay, 3)}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>

          {/* lluvia de reinas (intro) */}
          <div className="fr-rain" aria-hidden="true">
            {rain.map((q) => (
              <div
                key={q.id}
                className="fr-drop"
                style={
                  {
                    left: `${q.x}%`,
                    height: q.size,
                    zIndex: q.z,
                    "--h": `${q.size}px`,
                    "--dur": `${q.dur}s`,
                    "--delay": `${q.delay}s`,
                    "--r0": `${q.r0}deg`,
                    "--r1": `${q.r1}deg`,
                    "--spin": `${q.spin}deg`,
                    "--drift": `${q.drift}vw`,
                    filter: `${q.blur ? `blur(${q.blur}px) ` : ""}brightness(${q.bright})${q.shadow ? " drop-shadow(0 30px 40px rgba(0,0,0,.55))" : ""}`,
                  } as CSSProperties
                }
              >
                <QueenUse />
              </div>
            ))}
          </div>

          <div className="fr-ring" aria-hidden="true" />
          <div className="fr-ring fr-ring-2" aria-hidden="true" />
          <div className="fr-flash" aria-hidden="true" />
          <div className="fr-slam-flash" aria-hidden="true" />

          {/* título del hero */}
          <div className="fr-hero-copy">
            <p className="fr-eyebrow fr-fade" style={{ animationDelay: "3.7s" }}>
              Nosotras
            </p>
            <h1 className="fr-title fr-display" aria-label="Freya">
              {"Freya".split("").map((l, i) => (
                <span key={i} className="fr-letter" aria-hidden="true" style={{ animationDelay: `${3.45 + i * 0.1}s` }}>
                  {l}
                </span>
              ))}
            </h1>
            <p className="fr-sub fr-fade" style={{ animationDelay: "4.3s" }}>
              Diosa de la belleza. Reina de su propio tablero.
            </p>
          </div>
          <div className="fr-scroll fr-fade" style={{ animationDelay: "5s" }} aria-hidden="true">
            <span>Desliza</span>
            <i />
          </div>

          {/* capítulos */}
          {CHAPTERS.map((c, i) => (
            <div key={c.n} className={`fr-ch fr-ch-${i + 1}`}>
              <div className="fr-ch-l">
                <p className="fr-k">
                  <b>{c.n}</b> {c.k}
                </p>
                <h2 className="fr-hd">
                  {c.title} <em className="fr-display">{c.accent}</em>
                </h2>
              </div>
              <div className="fr-ch-r">
                <p className="fr-bd">{c.body}</p>
                <div className="fr-specs">
                  {c.specs.map(([l, t]) => (
                    <p className="fr-spec" key={l}>
                      <b>{l}</b>
                      <span>{t}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* riel lateral */}
          <div className="fr-rail" aria-hidden="true">
            <span>Freya · Nosotras</span>
            <div className="fr-rail-line" />
          </div>
        </div>
      </section>
    </main>
  );
}

/* ────────────────────────────────────────────────────────────
   ESTILOS
──────────────────────────────────────────────────────────── */
const css = `
.fr-root{
  --cream:#f6ece4; --rose:#e28b96; --mauve:#c96f74; --terra:#b54b38;
  --ruby:#9e1b24; --wine:#5c1322; --ink:#14030a;
  font-family:inherit;
  color:var(--cream); background:var(--ink);
  overflow-x:clip; -webkit-font-smoothing:antialiased;
}
.fr-root *{box-sizing:border-box}
.fr-display{font-family:var(--font-grand),cursive;font-weight:400}

.fr-grain{
  position:fixed;inset:0;pointer-events:none;z-index:60;opacity:.07;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ── ESCENA FIJA ───────────────────────── */
.fr-journey{position:relative;height:800vh}
.fr-stage{
  --base:18vh;
  position:sticky;top:0;height:100svh;overflow:hidden;isolation:isolate;
  background:var(--ink);
}
.fr-bg{
  position:absolute;inset:0;z-index:0;
  background:radial-gradient(ellipse at 50% 38%,#7d1a2d 0%,#5c1322 32%,#2a0710 72%,#14030a 100%);
}
.fr-void{
  position:absolute;inset:0;z-index:0;pointer-events:none;opacity:var(--void,0);
  background:radial-gradient(ellipse 70% 60% at 50% 72%,rgba(20,3,10,0) 0%,rgba(20,3,10,.55) 55%,rgba(10,1,5,.96) 100%);
}
.fr-spot{
  position:absolute;inset:0;z-index:1;opacity:0;pointer-events:none;
  background:
    radial-gradient(ellipse 38% 60% at 50% 0%,rgba(226,139,150,.42),transparent 70%),
    radial-gradient(ellipse 40% 30% at 50% 100%,rgba(158,27,36,.45),transparent 70%);
  animation:fr-fade-in 1.6s ease 3.2s forwards;
}
.fr-sparkles{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}
.fr-sparkle{position:absolute;color:var(--rose);opacity:0;animation:fr-twinkle 4.5s ease-in-out infinite}
@keyframes fr-twinkle{0%,100%{opacity:0;transform:translateY(0) scale(.6)}50%{opacity:.7;transform:translateY(-22px) scale(1)}}

/* ── MUNDO ───────────────────────── */
.fr-world{position:absolute;inset:0;z-index:3;perspective:1400px;perspective-origin:50% 50%}
.is-slam .fr-world{animation:fr-quake 1.1s linear .88s both}
@keyframes fr-quake{
  0%{transform:translate(0,0) rotate(0)}
  6%{transform:translate(-16px,11px) rotate(-.55deg)}
  12%{transform:translate(14px,-10px) rotate(.45deg)}
  20%{transform:translate(-10px,8px) rotate(-.3deg)}
  30%{transform:translate(8px,-6px) rotate(.22deg)}
  42%{transform:translate(-5px,4px) rotate(-.12deg)}
  56%{transform:translate(3px,-2px)}
  72%{transform:translate(-2px,1px)}
  100%{transform:translate(0,0) rotate(0)}
}

/* tablero */
.fr-board{
  position:absolute;left:50%;top:calc(100% - var(--base));z-index:1;
  width:2400px;height:2400px;margin:-1200px 0 0 -1200px;
  transform:rotateX(74deg);opacity:var(--board,0);
  -webkit-mask-image:radial-gradient(closest-side,#000 26%,transparent 100%);
  mask-image:radial-gradient(closest-side,#000 26%,transparent 100%);
}
.fr-squares{
  position:absolute;inset:0;
  background:repeating-conic-gradient(#4a0f1c 0 25%,#d98592 0 50%) 0 0/600px 600px;
}
.fr-squares::after{
  content:"";position:absolute;inset:0;
  background:
    linear-gradient(rgba(20,3,10,.35) 1px,transparent 1px) 0 0/300px 300px,
    linear-gradient(90deg,rgba(20,3,10,.35) 1px,transparent 1px) 0 0/300px 300px,
    radial-gradient(circle at 50% 50%,rgba(255,237,215,.16),transparent 45%);
}
.fr-sheen{
  position:absolute;inset:0;mix-blend-mode:soft-light;
  background:linear-gradient(115deg,transparent 30%,rgba(255,237,215,.9) 48%,transparent 62%) 0 0/300% 100%;
  background-position:calc(var(--p,0) * 100%) 0;
}
.fr-crater{
  position:absolute;left:50%;top:50%;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;opacity:0;
  background:radial-gradient(circle,rgba(255,237,215,.85) 0%,rgba(226,139,150,.55) 22%,rgba(158,27,36,.35) 50%,transparent 70%);
}
.is-slam .fr-crater{animation:fr-crater 1.6s ease-out .88s both}
@keyframes fr-crater{0%{opacity:0;transform:scale(.2)}12%{opacity:1;transform:scale(.9)}100%{opacity:.0;transform:scale(1.8)}}
.fr-wave{
  position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;
  border:5px solid rgba(255,237,215,.9);box-shadow:0 0 30px rgba(226,139,150,.8);opacity:0;
}
.fr-wave-2{border-color:rgba(226,139,150,.9)}
.fr-wave-3{border-color:rgba(158,27,36,.95)}
.is-slam .fr-wave{animation:fr-wave 1.9s cubic-bezier(.15,.6,.3,1) .88s both}
.is-slam .fr-wave-2{animation-delay:1.02s}
.is-slam .fr-wave-3{animation-delay:1.18s}
@keyframes fr-wave{0%{transform:scale(.3);opacity:1}100%{transform:scale(7.5);opacity:0}}
.is-slam .fr-board{animation:fr-thump 1.3s ease-out .88s both}
@keyframes fr-thump{
  0%{transform:rotateX(74deg) scale(1);filter:brightness(1)}
  7%{transform:rotateX(74deg) scale(1.04);filter:brightness(1.6)}
  24%{transform:rotateX(74deg) scale(.99);filter:brightness(1.1)}
  100%{transform:rotateX(74deg) scale(1);filter:brightness(1)}
}
.fr-cracks{position:absolute;left:50%;top:50%;width:1200px;height:1200px;margin:-600px 0 0 -600px;overflow:visible}
.fr-cracks path{
  fill:none;stroke:#ffedd7;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;
  stroke-dasharray:1;stroke-dashoffset:1;opacity:0;filter:drop-shadow(0 0 8px #e28b96);
}
.is-slam .fr-cracks path{animation:fr-crack .55s cubic-bezier(.2,.7,.2,1) both}
@keyframes fr-crack{0%{stroke-dashoffset:1;opacity:1}100%{stroke-dashoffset:0;opacity:.85}}

/* cartas sobre el tablero */
.fr-pcard{
  position:absolute;left:calc(50% + var(--x) * 1px);top:calc(50% + var(--y) * 1px);
  width:230px;height:322px;border-radius:18px;
  background:linear-gradient(145deg,#fffaf5,#ead7cc);border:1px solid rgba(92,19,34,.25);
  box-shadow:0 0 50px rgba(0,0,0,.55);
  opacity:var(--deal,0);
  transform:
    translate(calc(-50% + (1 - var(--deal,0)) * var(--ox)),calc(-50% + (1 - var(--deal,0)) * var(--oy)))
    rotate(calc(var(--rot) + (1 - var(--deal,0)) * var(--spin)));
}
.fr-pcard.is-back{
  background:repeating-linear-gradient(45deg,rgba(226,139,150,.28) 0 8px,transparent 8px 18px),linear-gradient(145deg,var(--ruby),var(--wine));
  border:10px solid var(--cream);
}
.fr-pc{position:absolute;display:flex;flex-direction:column;align-items:center;line-height:1;font-size:44px;font-weight:600;color:var(--wine)}
.fr-pc small{font-size:34px}
.fr-pc-tl{top:20px;left:22px}
.fr-pc-br{bottom:20px;right:22px;transform:rotate(180deg)}
.fr-pc-big{position:absolute;inset:0;display:grid;place-items:center;font-size:150px;color:var(--ink)}
.fr-pc-big.is-red{color:var(--ruby)}
.is-slam .fr-pcard{animation:fr-blast 1.2s cubic-bezier(.2,.8,.2,1) .88s both}
@keyframes fr-blast{
  0%{transform:translate(-50%,-50%) rotate(var(--rot))}
  100%{transform:translate(calc(-50% + var(--bx)),calc(-50% + var(--by))) rotate(calc(var(--rot) + var(--br)))}
}

.fr-glow{
  position:absolute;left:50%;bottom:calc(var(--base) - 10vh);z-index:1;width:70vh;height:20vh;margin-left:-35vh;pointer-events:none;
  background:radial-gradient(ellipse,rgba(226,139,150,.5),rgba(158,27,36,.25) 45%,transparent 70%);
  opacity:calc(var(--board,0) * .8);
}
.fr-shadow{
  position:absolute;left:50%;bottom:calc(var(--base) - 3vh);z-index:2;width:30vh;height:6vh;margin-left:-15vh;border-radius:50%;
  background:radial-gradient(ellipse,rgba(0,0,0,.9),rgba(0,0,0,.45) 45%,transparent 70%);
  filter:blur(4px);opacity:var(--shop,0);transform:scale(var(--sh,1));
}
.is-slam .fr-shadow{animation:fr-shadow-grow .88s cubic-bezier(.55,0,1,.45) both}
@keyframes fr-shadow-grow{0%{opacity:0;transform:scale(.25)}100%{opacity:.95;transform:scale(1.15)}}

/* fichas */
.fr-chips{position:absolute;inset:0;z-index:3;pointer-events:none}
.fr-stack{position:absolute;width:104px;height:42px;opacity:var(--board,0)}
.fr-stack-a{left:calc(50% - 400px);bottom:calc(var(--base) - 7vh)}
.fr-stack-b{left:calc(50% + 300px);bottom:calc(var(--base) - 10vh)}
.fr-chip{
  position:absolute;left:0;bottom:calc(var(--i) * 7px);width:104px;height:42px;border-radius:50%;
  background:var(--c);border:2px dashed rgba(255,237,215,.85);
  box-shadow:0 5px 0 var(--cd),0 8px 12px rgba(0,0,0,.5);
}
.fr-chip::after{content:"";position:absolute;inset:7px 14px;border-radius:50%;border:1.5px solid rgba(255,237,215,.55)}
.is-slam .fr-stack{animation:fr-hop 1.1s ease-out .88s both}
.is-slam .fr-stack-b{animation-delay:.95s}
@keyframes fr-hop{
  0%{transform:translateY(0) rotate(0)}
  22%{transform:translateY(-46px) rotate(-6deg)}
  52%{transform:translateY(0) rotate(2deg)}
  70%{transform:translateY(-10px)}
  100%{transform:translateY(0) rotate(0)}
}

/* ── REINA ───────────────────────── */
.fr-qpos{
  position:absolute;left:50%;bottom:var(--base);z-index:4;
  height:62vh;aspect-ratio:200/490;transform-origin:50% 100%;will-change:transform;
  transform:translate3d(-50%,calc(var(--qy,0) * 1vh),0) scale(var(--qs,1)) rotate(calc(var(--qr,0) * 1deg));
}
.fr-qslam{height:100%;transform-origin:50% 100%}
.is-slam .fr-qslam{animation:fr-slam 1.9s linear both}
@keyframes fr-slam{
  0%{transform:translateY(0) rotate(0) scale(1,1);animation-timing-function:cubic-bezier(.55,0,.95,.5)}
  46%{transform:translateY(${UP}vh) rotate(0) scale(1,1)}
  50%{transform:translateY(${UP}vh) scale(1.07,.9);animation-timing-function:ease-out}
  58%{transform:translateY(${UP}vh) scale(.98,1.03)}
  68%{transform:translateY(${UP}vh) scale(1.015,.99)}
  80%,100%{transform:translateY(${UP}vh) scale(1,1)}
}
.fr-land{
  height:100%;animation:fr-land 1.5s 2.5s both;
  filter:drop-shadow(0 20px 24px rgba(0,0,0,.55)) drop-shadow(0 0 40px rgba(226,139,150,.2));
}
@keyframes fr-land{
  0%{transform:translateY(-130vh) rotate(-16deg) scale(1.12);animation-timing-function:cubic-bezier(.5,0,1,.6)}
  50%{transform:translateY(0) rotate(3deg) scale(1);animation-timing-function:cubic-bezier(0,.5,.5,1)}
  68%{transform:translateY(-5vh) rotate(-1.5deg);animation-timing-function:cubic-bezier(.5,0,1,.6)}
  82%{transform:translateY(0) rotate(.8deg);animation-timing-function:ease-out}
  100%{transform:none}
}
.fr-tilt{height:100%;transform:rotateY(var(--mx,0deg)) rotateX(var(--my,0deg));transition:transform .25s ease-out}
.fr-float{position:relative;height:100%;animation:fr-float 6s ease-in-out 4.2s infinite}
.is-slam .fr-float{animation:none}
@keyframes fr-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
.fr-refl{
  position:absolute;left:0;top:100%;width:100%;height:100%;transform:scaleY(-1);pointer-events:none;
  opacity:calc(var(--board,0) * var(--refl,1) * .3);filter:blur(1.5px);
  -webkit-mask-image:linear-gradient(to top,rgba(0,0,0,.9),transparent 55%);
  mask-image:linear-gradient(to top,rgba(0,0,0,.9),transparent 55%);
}

/* polvo */
.fr-dust{position:absolute;left:50%;bottom:var(--base);z-index:5;pointer-events:none}
.fr-puff{
  position:absolute;left:0;bottom:0;border-radius:50%;opacity:0;filter:blur(3px);
  background:radial-gradient(circle,rgba(246,236,228,.8),rgba(226,139,150,.4) 50%,transparent 72%);
}
.fr-puff.is-warm{background:radial-gradient(circle,rgba(255,237,215,.9),rgba(158,27,36,.45) 55%,transparent 75%)}
.is-slam .fr-puff{animation:fr-puff 1.6s ease-out both}
@keyframes fr-puff{
  0%{opacity:0;transform:translate(0,0) scale(.3)}
  14%{opacity:.85}
  100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(2)}
}

/* ── INTRO: LLUVIA ───────────────────────── */
.fr-rain{position:absolute;inset:0;z-index:4;pointer-events:none;perspective:900px;transform-style:preserve-3d}
.fr-drop{position:absolute;top:0;aspect-ratio:200/490;will-change:transform;animation:fr-fall var(--dur) cubic-bezier(.45,0,.9,.55) var(--delay) both}
@keyframes fr-fall{
  0%{transform:translate3d(-50%,calc(-1 * var(--h) - 12vh),0) rotateZ(var(--r0)) rotateY(0deg)}
  100%{transform:translate3d(calc(-50% + var(--drift)),115vh,0) rotateZ(var(--r1)) rotateY(var(--spin))}
}
.fr-ring{
  position:absolute;left:50%;top:50%;z-index:2;width:240px;height:240px;margin:-120px 0 0 -120px;
  border-radius:50%;border:2px solid var(--rose);opacity:0;pointer-events:none;
  animation:fr-ring 1.8s cubic-bezier(.2,.6,.3,1) 3.25s both;
}
.fr-ring-2{border-color:var(--ruby);animation-delay:3.4s}
@keyframes fr-ring{0%{transform:scale(.2);opacity:.9}100%{transform:scale(7);opacity:0}}
.fr-flash,.fr-slam-flash{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;
  background:radial-gradient(circle at 50% 70%,rgba(246,236,228,.6),rgba(226,139,150,.25) 40%,transparent 70%)}
.fr-flash{animation:fr-flash 1s ease-out 3.25s both}
.is-slam .fr-slam-flash{animation:fr-flash 1s ease-out .88s both}
@keyframes fr-flash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}

/* ── TEXTO HERO ───────────────────────── */
.fr-hero-copy{
  position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;
  text-align:center;padding:0 20px;pointer-events:none;
  opacity:var(--ht,1);transform:translateY(calc((1 - var(--ht,1)) * -60px));filter:blur(calc((1 - var(--ht,1)) * 10px));
}
.fr-eyebrow{letter-spacing:.5em;text-transform:uppercase;font-size:.8rem;margin:0 0 .5rem;color:var(--rose);text-shadow:0 2px 20px rgba(0,0,0,.6)}
.fr-title{
  margin:0;font-size:clamp(6rem,24vw,17rem);line-height:.95;color:var(--cream);
  text-shadow:0 0 50px rgba(226,139,150,.55),0 6px 0 rgba(92,19,34,.8),0 20px 60px rgba(0,0,0,.6);
}
.fr-letter{display:inline-block;animation:fr-letter .95s cubic-bezier(.2,.8,.2,1) both}
@keyframes fr-letter{
  0%{opacity:0;transform:translateY(80px) scale(1.3) rotate(5deg);filter:blur(16px)}
  100%{opacity:1;transform:none;filter:blur(0)}
}
.fr-sub{margin:.4rem 0 0;font-size:clamp(1rem,2vw,1.4rem);letter-spacing:.04em;text-shadow:0 2px 20px rgba(0,0,0,.7)}
.fr-fade{animation:fr-fade-in 1.2s ease both}
@keyframes fr-fade-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.fr-scroll{
  position:absolute;left:50%;bottom:26px;z-index:7;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;gap:10px;
  letter-spacing:.35em;text-transform:uppercase;font-size:.68rem;opacity:var(--ht,1);
}
.fr-scroll i{display:block;width:1px;height:46px;background:linear-gradient(var(--rose),transparent);animation:fr-drip 2s ease-in-out infinite}
@keyframes fr-drip{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}

/* ── CAPÍTULOS ───────────────────────── */
.fr-ch{
  position:absolute;inset:0;z-index:7;display:grid;
  grid-template-columns:minmax(0,1fr) minmax(280px,30vw) minmax(0,1fr);
  align-items:center;column-gap:2vw;padding:0 6vw;pointer-events:none;
  opacity:var(--c);transform:translateY(calc((1 - var(--c)) * 36px));
}
.fr-ch-1{--c:var(--c1,0)} .fr-ch-2{--c:var(--c2,0)} .fr-ch-3{--c:var(--c3,0)}
.fr-ch-l{grid-column:1;justify-self:start;max-width:30rem}
.fr-ch-r{grid-column:3;justify-self:end;max-width:26rem;text-align:left}
.fr-k{margin:0;display:flex;gap:.9rem;align-items:center;letter-spacing:.32em;text-transform:uppercase;font-size:.72rem;color:var(--rose)}
.fr-k b{font-weight:500;color:var(--cream)}
.fr-hd{margin:1rem 0 0;font-size:clamp(2rem,4.2vw,3.7rem);font-weight:500;line-height:1.05;color:var(--cream);text-shadow:0 4px 30px rgba(0,0,0,.5)}
.fr-hd em{font-style:normal;font-size:1.3em;color:var(--rose);line-height:.8}
.fr-bd{margin:0;font-size:clamp(1rem,1.25vw,1.2rem);line-height:1.75;color:rgba(246,236,228,.88)}
.fr-specs{margin-top:1.6rem;padding-top:1.3rem;border-top:1px dashed rgba(226,139,150,.45);display:grid;gap:12px}
.fr-spec{margin:0;display:grid;grid-template-columns:86px 1fr;gap:16px;border-left:2px solid var(--rose);padding-left:16px;font-size:.95rem;color:rgba(246,236,228,.9)}
.fr-spec b{letter-spacing:.28em;text-transform:uppercase;font-size:.64rem;font-weight:500;color:var(--rose);padding-top:.35rem}

/* ── RIEL ───────────────────────── */
.fr-rail{position:absolute;right:22px;top:50%;transform:translateY(-50%);z-index:9;pointer-events:none;display:flex;align-items:center;gap:14px}
.fr-rail span{writing-mode:vertical-rl;letter-spacing:.32em;text-transform:uppercase;font-size:.64rem;color:rgba(246,236,228,.8)}
.fr-rail-line{position:relative;width:0;height:170px;border-left:1px dashed rgba(246,236,228,.35)}
.fr-rail-line::after{content:"";position:absolute;left:-1.5px;top:0;width:2px;height:calc(var(--p,0) * 100%);background:var(--rose)}

/* ── RESPONSIVE ───────────────────────── */
@media (max-width:900px){
  .fr-stage{--base:24vh}
  .fr-qpos{height:48vh}
  .fr-chips{display:none}
  .fr-ch{
    grid-template-columns:1fr;align-content:space-between;align-items:start;padding:11vh 7vw 8vh;
  }
  .fr-ch::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(rgba(20,3,10,.88),transparent 34%,transparent 58%,rgba(20,3,10,.92))}
  .fr-ch-l,.fr-ch-r{grid-column:1;justify-self:start;max-width:none}
  .fr-specs{display:none}
  .fr-rail{display:none}
  .fr-pcard{width:170px;height:238px}
}

/* ── ACCESIBILIDAD ───────────────────────── */
@media (prefers-reduced-motion:reduce){
  .fr-rain,.fr-ring,.fr-flash,.fr-slam-flash{display:none}
  .fr-land,.fr-float,.fr-letter,.fr-fade,.fr-spot,.fr-sparkle{animation:none}
  .fr-spot{opacity:1}
}
`;