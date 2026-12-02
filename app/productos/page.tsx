import Image from "next/image";
import { Grand_Hotel } from "next/font/google";
import { getBeautyProducts } from "@/app/services/products";
import PokerDeckGrid from "./PokerDeckGrid";
import Reveal from "./Reveal";

const fontBrand = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const PRODUCTOS_FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');

.font-editorial-accent {
  font-family: ${fontBrand.style.fontFamily}, 'Grand Hotel', cursive;
}

/* ───────── Keyframes ───────── */
@keyframes fadeUpSoft {
  0% { opacity: 0; transform: translateY(22px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes floatSlow {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(0, -10px, 0) scale(1.03); }
}

@keyframes pulseDot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.6; }
}

@keyframes pingRing {
  0% { transform: scale(1); opacity: 0.55; }
  80%, 100% { transform: scale(3.2); opacity: 0; }
}

@keyframes shineSweep {
  0% { transform: translateX(-130%) skewX(-20deg); }
  100% { transform: translateX(260%) skewX(-20deg); }
}

@keyframes arrowNudge {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

@keyframes badgeGlow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(158, 27, 36, 0); }
  50% { box-shadow: 0 0 0 6px rgba(158, 27, 36, 0.10); }
}

/* ───────── Entrada inicial (hero) ───────── */
.animate-fade-up {
  opacity: 0;
  animation: fadeUpSoft 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.delay-100 { animation-delay: 100ms; }
.delay-200 { animation-delay: 200ms; }
.delay-300 { animation-delay: 300ms; }
.delay-400 { animation-delay: 400ms; }

.animate-float-slow { animation: floatSlow 7s ease-in-out infinite; }
.animate-pulse-dot { animation: pulseDot 2.8s ease-in-out infinite; }

/* ───────── Scroll reveal ───────── */
.reveal {
  opacity: 0;
  transform: translate3d(0, 36px, 0);
  filter: blur(6px);
  transition:
    opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.9s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: var(--reveal-delay, 0ms);
  will-change: opacity, transform;
}
.reveal[data-reveal="left"] { transform: translate3d(-48px, 0, 0); }
.reveal[data-reveal="right"] { transform: translate3d(48px, 0, 0); }
.reveal[data-reveal="scale"] { transform: translate3d(0, 24px, 0) scale(0.94); }

.reveal.is-visible {
  opacity: 1;
  transform: none;
  filter: none;
  will-change: auto;
}

/* ───────── Subrayado dibujado bajo palabras manuscritas ───────── */
.accent-underline {
  position: relative;
}
.accent-underline::after {
  content: "";
  position: absolute;
  left: 2%;
  right: 2%;
  bottom: 0.02em;
  height: 0.07em;
  min-height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, #9e1b24, rgba(158, 27, 36, 0.15));
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1) 0.45s;
}
.reveal.is-visible .accent-underline::after,
.animate-fade-up .accent-underline::after {
  transform: scaleX(1);
}
.animate-fade-up .accent-underline::after {
  transition-delay: 0.9s;
}

/* ───────── Brillo que cruza imágenes / botones al hover ───────── */
.shine { position: relative; overflow: hidden; }
.shine::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 40%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(255, 255, 255, 0.35),
    transparent
  );
  transform: translateX(-130%) skewX(-20deg);
  pointer-events: none;
  z-index: 5;
}
.shine:hover::after {
  animation: shineSweep 1.1s ease-out;
}

/* ───────── Microinteracciones de botones ───────── */
.btn-pop { position: relative; overflow: hidden; isolation: isolate; }
.btn-pop::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 45%;
  background: linear-gradient(
    100deg,
    transparent,
    rgba(255, 255, 255, 0.28),
    transparent
  );
  transform: translateX(-140%) skewX(-20deg);
}
.btn-pop:hover::before {
  animation: shineSweep 0.9s ease-out;
}
.btn-pop:hover .btn-arrow {
  animation: arrowNudge 0.9s ease-in-out infinite;
}

/* ───────── Anillo "ping" del punto del separador ───────── */
.dot-ping::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: #9e1b24;
  animation: pingRing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
}

/* ───────── Insignias con resplandor sutil ───────── */
.badge-glow { animation: badgeGlow 3.2s ease-in-out infinite; }

/* ───────── Tarjetas: línea inferior que crece ───────── */
.card-underline::before {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, #9e1b24, #5c1322);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.card-underline:hover::before { transform: scaleX(1); }

/* ───────── Accesibilidad: sin movimiento ───────── */
@media (prefers-reduced-motion: reduce) {
  .animate-fade-up,
  .animate-float-slow,
  .animate-pulse-dot,
  .badge-glow,
  .dot-ping::before {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
  /* Con movimiento reducido: solo un fade suave, sin desplazamiento ni blur */
  .reveal {
    transform: none !important;
    filter: none !important;
    transition: opacity 0.6s ease !important;
  }
  .reveal.is-visible { opacity: 1 !important; }
  .accent-underline::after { transform: scaleX(1) !important; transition: none !important; }
  .shine:hover::after,
  .btn-pop:hover::before,
  .btn-pop:hover .btn-arrow { animation: none !important; }
}
`;

const TEXTURE_PILLARS = [
  {
    code: "01",
    tag: "Textura",
    title: "Fusión sedosa",
    description:
      "Fórmulas cremosas y ligeras que se integran con facilidad sobre la piel sin dejar sensación pesada ni parches.",
  },
  {
    code: "02",
    tag: "Color",
    title: "Pigmento modulable",
    description:
      "Desde un toque sutil y natural hasta una intensidad más marcada, construye el acabado que prefieras en segundos.",
  },
  {
    code: "03",
    tag: "Confort",
    title: "Cuidado continuo",
    description:
      "Pensado para acompañar tu rutina diaria manteniendo la piel cómoda, flexible y luminosa a lo largo del día.",
  },
];

const DAILY_MOMENTS = [
  {
    badge: "Mañana · Luz natural",
    title: "Práctico y luminoso",
    subtitle: "Para rutinas ágiles y acabados frescos",
    points: [
      "Ideal para quienes buscan verse arregladas en pocos minutos",
      "Acabados suaves que respetan la naturalidad del rostro",
      "Fácil de reaplicar o difuminar en cualquier momento",
    ],
    variant: "light" as const,
  },
  {
    badge: "Tarde y noche · Presencia",
    title: "Profundo y envolvente",
    subtitle: "Para elevar el look con mayor intensidad",
    points: [
      "Tonos con más carácter para salidas, eventos o planes especiales",
      "Texturas que mantienen su presencia sin resecar",
      "Combinaciones versátiles entre labios, mejillas y mirada",
    ],
    variant: "dark" as const,
  },
];

export default async function ProductosPage() {
  const products = await getBeautyProducts();

  return (
    <main className="min-h-screen bg-[#faf6f1] text-ink overflow-x-clip">
      <style>{PRODUCTOS_FONT_CSS}</style>
      {/* Si JS está desactivado, todo el contenido se muestra igualmente */}
      <noscript>
        <style>{`.reveal{opacity:1!important;transform:none!important;filter:none!important}`}</style>
      </noscript>

      {/* Cabecera editorial + Dúo de modelos */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-12 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-12">
          <div className="lg:col-span-7 animate-fade-up">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9e1b24] font-medium">
              Encuentra tu ritual
            </p>
            <h1 className="mt-3 text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight leading-[0.95] text-ink">
              Elige tu{" "}
              <span className="accent-underline inline-block font-editorial-accent text-[#9e1b24] font-normal text-6xl sm:text-7xl md:text-8xl transition-transform duration-500 hover:scale-[1.03] origin-left">
                estado.
              </span>
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-2 animate-fade-up delay-100">
            <p className="text-sm sm:text-base text-ink/75 leading-relaxed max-w-md">
              Fórmulas versátiles con pigmentos vivos y texturas sedosas.
              Explora cada esencia de Freya pensada para acompañarte de día o
              de noche.
            </p>
          </div>
        </div>

        {/* Galería inicial: Modelo 1 horizontal + Modelos 2 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch animate-fade-up delay-200">
          <figure className="shine md:col-span-7 group relative overflow-hidden rounded-[1.75rem] bg-[#faf6f1] border border-[#5c1322]/15 aspect-[16/10] sm:aspect-[16/9] transition-all duration-500 hover:-translate-y-1 hover:border-[#9e1b24]/30 hover:shadow-[0_20px_50px_-15px_rgba(92,19,34,0.18)]">
            <Image
              src="/images/modelo1.jpg"
              alt="Modelo Freya — Ritual luminoso"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 58vw"
              priority
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-6 sm:p-7 bg-gradient-to-t from-[#161826]/75 via-[#161826]/20 to-transparent text-[#faf6f1] flex items-end justify-between gap-4 transition-transform duration-500 group-hover:translate-y-[-2px]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#faf6f1]/80 block">
                  Look 01 · Piel &amp; Luz
                </span>
                <p className="text-lg sm:text-xl font-medium mt-0.5">
                  Acabado sedoso natural
                </p>
              </div>
              <span className="rounded-full bg-[#faf6f1]/20 backdrop-blur-md px-3.5 py-1 text-xs shrink-0 transition-all duration-300 group-hover:bg-[#faf6f1]/30 group-hover:scale-105">
                Colección Base &amp; Rubor
              </span>
            </figcaption>
          </figure>

          <figure className="shine md:col-span-5 group relative overflow-hidden rounded-[1.75rem] bg-[#faf6f1] border border-[#5c1322]/15 aspect-[4/5] md:aspect-auto md:min-h-[360px] transition-all duration-500 hover:-translate-y-1 hover:border-[#9e1b24]/30 hover:shadow-[0_20px_50px_-15px_rgba(92,19,34,0.22)]">
            <Image
              src="/images/modelo2.jpg"
              alt="Modelos Freya — Color intenso"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-6 sm:p-7 bg-gradient-to-t from-[#5c1322]/85 via-[#5c1322]/25 to-transparent text-[#faf6f1] transition-transform duration-500 group-hover:translate-y-[-2px]">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#faf6f1]/80 block">
                Look 02 · Rubí &amp; Vino
              </span>
              <p className="text-lg sm:text-xl font-medium mt-0.5">
                Pigmento que habla por ti
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Separador editorial */}
      <div id="catalogo" className="max-w-7xl mx-auto px-6 md:px-12 scroll-mt-8">
        <Reveal>
          <div className="border-t border-[#5c1322]/15 pt-12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="dot-ping relative h-2 w-2 rounded-full bg-[#9e1b24] animate-pulse-dot" />
                <p className="text-xs uppercase tracking-[0.2em] text-[#9e1b24] font-medium">
                  Catálogo Freya
                </p>
              </div>
              <h2 className="mt-3 text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight leading-[1] text-ink">
                Descubre cada{" "}
                <span className="accent-underline inline-block font-editorial-accent text-[#9e1b24] font-normal text-5xl sm:text-6xl md:text-7xl">
                  esencia.
                </span>
              </h2>
            </div>
            <span className="badge-glow self-start md:self-auto rounded-full border border-[#5c1322]/15 px-4 py-1.5 text-xs text-muted">
              {products.length} productos disponibles
            </span>
          </div>
        </Reveal>
      </div>

      {/* Grilla de cartas estilo póker + modal estilo Instagram */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pb-20">
        <Reveal direction="scale" delay={100} threshold={0.05}>
          <PokerDeckGrid products={products} />
        </Reveal>
      </section>

      {/* Sección general 1: Filosofía de fórmula y textura con hover y movimiento */}
      <section
        id="texturas"
        className="max-w-7xl mx-auto px-6 md:px-12 py-16 border-t border-[#5c1322]/15 scroll-mt-8"
      >
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#9e1b24] font-medium">
                Esencia Freya
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-ink">
                Hecho para sentir{" "}
                <span className="accent-underline inline-block font-editorial-accent text-[#9e1b24] font-normal text-4xl sm:text-5xl md:text-6xl">
                  bien en tu piel.
                </span>
              </h2>
            </div>
            <p className="text-sm text-ink/70 max-w-md leading-relaxed">
              Creemos en el maquillaje como una extensión natural de tu estilo:
              fácil de llevar, agradable al tacto y adaptable a cada día.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TEXTURE_PILLARS.map((item, index) => (
            <Reveal key={item.code} delay={index * 140} className="h-full">
              <article className="card-underline group relative h-full overflow-hidden rounded-[1.75rem] border border-[#5c1322]/15 bg-white/55 p-7 sm:p-8 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-2 hover:bg-white hover:border-[#9e1b24]/35 hover:shadow-[0_22px_45px_-18px_rgba(92,19,34,0.18)] active:scale-[0.99]">
                {/* Barra superior animada en hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#9e1b24] to-[#5c1322] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                />

                <div>
                  <div className="flex items-center justify-between text-[#9e1b24] mb-8">
                    <span className="text-xs font-medium tracking-[0.2em] uppercase transition-transform duration-300 group-hover:translate-x-1">
                      {item.tag}
                    </span>
                    <span className="text-xs font-medium tracking-[0.2em] text-ink/45 transition-all duration-300 group-hover:text-[#9e1b24] group-hover:scale-125 group-hover:-rotate-6">
                      {item.code}
                    </span>
                  </div>
                  <h3 className="text-xl font-medium text-ink transition-all duration-300 group-hover:text-[#5c1322] group-hover:translate-x-0.5">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-ink/75 leading-relaxed transition-colors duration-300 group-hover:text-ink/90">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#5c1322]/10 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-ink/50">
                  <span>Freya</span>
                  <span className="inline-flex items-center gap-1.5 transition-colors duration-300 group-hover:text-[#9e1b24]">
                    Uso cotidiano
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-300 group-hover:translate-x-1.5"
                    >
                      →
                    </span>
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Sección general 2: Momentos del día con desplazamiento y brillo ambiental */}
      <section
        id="momentos"
        className="max-w-7xl mx-auto px-6 md:px-12 py-12 scroll-mt-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {DAILY_MOMENTS.map((moment, momentIndex) => {
            const isDark = moment.variant === "dark";

            return (
              <Reveal
                key={moment.title}
                direction={momentIndex === 0 ? "left" : "right"}
                delay={momentIndex * 120}
                className="h-full"
              >
                <div
                  className={
                    isDark
                      ? "group relative h-full overflow-hidden rounded-[1.75rem] bg-[#5c1322] text-[#faf6f1] p-8 sm:p-10 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-16px_rgba(92,19,34,0.42)]"
                      : "group relative h-full overflow-hidden rounded-[1.75rem] border border-[#5c1322]/15 bg-[#f4ece1] p-8 sm:p-10 flex flex-col justify-between transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-[#9e1b24]/30 hover:shadow-[0_24px_50px_-16px_rgba(92,19,34,0.16)]"
                  }
                >
                  {/* Halo decorativo que se mueve al hacer hover */}
                  <div
                    aria-hidden="true"
                    className={
                      isDark
                        ? "pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#9e1b24]/40 blur-3xl transition-transform duration-700 ease-out group-hover:scale-125 group-hover:-translate-x-4 group-hover:translate-y-4"
                        : "pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#9e1b24]/10 blur-3xl transition-transform duration-700 ease-out group-hover:scale-125 group-hover:-translate-x-4 group-hover:translate-y-4"
                    }
                  />

                  <div className="relative z-10">
                    <span
                      className={
                        isDark
                          ? "inline-block rounded-full bg-[#faf6f1]/15 px-3.5 py-1 text-[11px] uppercase tracking-[0.18em] text-[#faf6f1]/90 transition-all duration-300 group-hover:bg-[#faf6f1]/25 group-hover:scale-105"
                          : "inline-block rounded-full border border-[#5c1322]/20 px-3.5 py-1 text-[11px] uppercase tracking-[0.18em] text-[#5c1322] transition-all duration-300 group-hover:border-[#9e1b24] group-hover:text-[#9e1b24] group-hover:scale-105"
                      }
                    >
                      {moment.badge}
                    </span>
                    <h3 className="mt-5 text-3xl sm:text-4xl font-medium leading-tight transition-transform duration-300 group-hover:translate-x-1">
                      {moment.title}
                    </h3>
                    <p
                      className={
                        isDark
                          ? "mt-2 text-sm text-[#faf6f1]/75"
                          : "mt-2 text-sm text-ink/70"
                      }
                    >
                      {moment.subtitle}
                    </p>
                  </div>

                  <ul
                    className={
                      isDark
                        ? "relative z-10 mt-8 space-y-2.5 text-xs sm:text-sm text-[#faf6f1]/85 border-t border-[#faf6f1]/15 pt-6"
                        : "relative z-10 mt-8 space-y-2.5 text-xs sm:text-sm text-ink/80 border-t border-[#5c1322]/10 pt-6"
                    }
                  >
                    {moment.points.map((point, pointIndex) => (
                      <li
                        key={point}
                        style={{ transitionDelay: `${pointIndex * 60}ms` }}
                        className="flex items-start gap-2.5 transition-transform duration-300 group-hover:translate-x-1.5"
                      >
                        <span
                          className={
                            isDark
                              ? "text-[#f3c6c9] mt-0.5 transition-transform duration-300 group-hover:scale-150"
                              : "text-[#9e1b24] mt-0.5 transition-transform duration-300 group-hover:scale-150"
                          }
                          style={{ transitionDelay: `${pointIndex * 60}ms` }}
                        >
                          •
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Sección general 3: Cierre editorial con movimiento ambiental y botones interactivos */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-10 pb-28">
        <Reveal direction="scale" threshold={0.2}>
          <div className="group relative overflow-hidden rounded-[2rem] border border-[#5c1322]/15 bg-white/65 px-6 py-12 sm:px-12 sm:py-16 text-center transition-all duration-500 hover:bg-white/90 hover:border-[#9e1b24]/25 hover:shadow-[0_24px_60px_-20px_rgba(92,19,34,0.14)]">
            {/* Esferas suaves flotantes en segundo plano */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-[#9e1b24]/[0.07] blur-3xl animate-float-slow"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#5c1322]/[0.07] blur-3xl animate-float-slow delay-300"
            />

            <div className="relative z-10">
              <p className="text-xs uppercase tracking-[0.22em] text-[#9e1b24] font-medium">
                Belleza sin complicaciones
              </p>
              <h2 className="mt-3 text-3xl sm:text-5xl font-medium tracking-tight text-ink max-w-2xl mx-auto leading-[1.08]">
                Cada detalle cuenta para tu{" "}
                <span className="accent-underline inline-block font-editorial-accent text-[#9e1b24] font-normal text-4xl sm:text-6xl transition-transform duration-500 group-hover:scale-[1.03]">
                  ritmo diario.
                </span>
              </h2>
              <p className="mt-4 text-sm sm:text-base text-ink/70 max-w-xl mx-auto leading-relaxed">
                Revisa las opciones disponibles en la sección superior y elige
                los tonos y acabados que mejor se adapten a tu estilo.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a
                  href="#catalogo"
                  className="btn-pop group/btn inline-flex items-center gap-2 rounded-full bg-[#9e1b24] px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-[#faf6f1] font-medium transition-all duration-300 hover:bg-[#5c1322] hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
                >
                  <span>Volver a los productos</span>
                  <span
                    aria-hidden="true"
                    className="btn-arrow inline-block transition-transform duration-300"
                  >
                    ↑
                  </span>
                </a>
                <a
                  href="#texturas"
                  className="btn-pop inline-flex items-center gap-2 rounded-full border border-[#5c1322]/25 px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-ink font-medium transition-all duration-300 hover:border-[#5c1322] hover:bg-[#5c1322]/5 hover:-translate-y-0.5 active:scale-95"
                >
                  Ver características
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}