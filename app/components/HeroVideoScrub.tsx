"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import LipstickScene from "./LipstickScene";

const LEFT_VIDEO = "https://media.kolpusites.com/Mika/left.mp4";
const RIGHT_VIDEO = "https://media.kolpusites.com/Mika/right.mp4";

const DEAD_ZONE_PCT = 5;
const SMOOTHING = 0.18;
const CROSSED_MAPPING = true;

export default function HeroVideoScrub() {
  const stageRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const vidLeftRef = useRef<HTMLVideoElement>(null);
  const vidRightRef = useRef<HTMLVideoElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvasWrap = canvasWrapRef.current;
    const vidLeft = vidLeftRef.current;
    const vidRight = vidRightRef.current;
    const cursor = cursorRef.current;

    if (!stage || !canvasWrap || !vidLeft || !vidRight) return;

    vidLeft.muted = true;
    vidRight.muted = true;

    let mouseX: number | null = null;
    let active: "left" | "right" = "right";
    let seekTarget: number | null = null;
    let seeking = false;
    let lastOn: HTMLVideoElement | null = null;
    let seekBail: ReturnType<typeof setTimeout>;
    let frame = 0;

    const isTouch = () =>
      window.matchMedia("(hover:none),(max-width:1023px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    const reveal = () => {
      canvasWrap.style.opacity = "1";
    };

    vidLeft.addEventListener("loadeddata", reveal, { once: true });
    vidRight.addEventListener("loadeddata", reveal, { once: true });

    function requestSeek(v: HTMLVideoElement) {
      const d = v.duration;
      if (!d || !isFinite(d) || v.readyState < 2) return;
      if (seeking || document.hidden || seekTarget === null) return;
      const t = seekTarget * d;
      if (Math.abs(v.currentTime - t) < 0.008) return;

      seeking = true;
      const done = () => {
        v.removeEventListener("seeked", done);
        v.removeEventListener("error", done);
        clearTimeout(seekBail);
        seeking = false;
      };
      v.addEventListener("seeked", done, { once: true });
      v.addEventListener("error", done, { once: true });
      seekBail = setTimeout(done, 400);
      v.currentTime = t;
    }

    function tick() {
      frame = requestAnimationFrame(tick);
      if (isTouch()) return;

      const w = window.innerWidth;
      const cx = w / 2;
      const dz = Math.max(30, w * (DEAD_ZONE_PCT / 100));
      const x = mouseX == null ? cx : mouseX;
      let prog = 0;

      if (Math.abs(x - cx) > dz) {
        if (x < cx - dz) {
          active = CROSSED_MAPPING ? "right" : "left";
          prog = (cx - dz - x) / Math.max(1, cx - dz);
        } else {
          active = CROSSED_MAPPING ? "left" : "right";
          prog = (x - cx - dz) / Math.max(1, w - cx - dz);
        }
        prog = Math.max(0, Math.min(1, prog));
      }

      const on = active === "left" ? vidLeft! : vidRight!;
      const off = active === "left" ? vidRight! : vidLeft!;

      if (on.style.display !== "block") on.style.display = "block";
      if (off.style.display !== "none") off.style.display = "none";
      if (lastOn !== on) {
        lastOn = on;
        seeking = false;
      }

      seekTarget =
        seekTarget == null ? prog : seekTarget + (prog - seekTarget) * SMOOTHING;
      if (Math.abs(prog - seekTarget) < 0.002) seekTarget = prog;

      requestSeek(on);
    }

    function onMove(e: MouseEvent) {
      if (isTouch() || !cursor || !stage) return;
      const rect = stage.getBoundingClientRect();
      const insideStage =
        e.clientY >= rect.top && e.clientY <= rect.bottom;

      if (!insideStage) {
        cursor.style.opacity = "0";
        return;
      }

      mouseX = e.clientX;
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;

      const over = document.elementFromPoint(e.clientX, e.clientY);
      const onTarget = over && over.closest("[data-hit]");
      cursor.style.opacity = onTarget ? "0" : "1";
      stage.style.cursor = onTarget ? "auto" : "none";
    }

    window.addEventListener("mousemove", onMove);

    // Fallback táctil / pantallas pequeñas
    const show = (a: HTMLVideoElement, b: HTMLVideoElement) => {
      a.style.display = "block";
      b.style.display = "none";
      a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    };

    const onLeftEnded = () => show(vidRight, vidLeft);
    const onRightEnded = () => show(vidLeft, vidRight);

    if (isTouch() && !reduced) {
      vidLeft.addEventListener("ended", onLeftEnded);
      vidRight.addEventListener("ended", onRightEnded);
      show(vidLeft, vidRight);
    }

    frame = requestAnimationFrame(tick);
    tick();
    reveal();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
      vidLeft.removeEventListener("ended", onLeftEnded);
      vidRight.removeEventListener("ended", onRightEnded);
      clearTimeout(seekBail);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className="relative w-full min-h-[calc(100vh-88px)] bg-[#161826] text-[#F2F1F6] overflow-hidden select-none flex items-center"
    >
      {/* Capa 0: Videos controlados por el puntero */}
      <div
        ref={canvasWrapRef}
        className="absolute inset-0 z-0 pointer-events-none opacity-0 transition-opacity duration-300"
      >
        <video
          ref={vidLeftRef}
          src={LEFT_VIDEO}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          style={{ display: "none" }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <video
          ref={vidRightRef}
          src={RIGHT_VIDEO}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          style={{ display: "block" }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Capa 10: Transición degradada inferior para fundir con la sección siguiente */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 z-10"
        style={{
          background:
            "linear-gradient(to bottom, rgba(22, 24, 38, 0) 0%, rgba(250, 246, 241, 0.45) 62%, #faf6f1 100%)",
        }}
      />

      {/* Contenido principal: Texto editorial + Labial 3D interactivo */}
      <div className="relative z-20 max-w-6xl mx-auto w-full px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="mix-blend-exclusion">
          <p className="text-xs uppercase tracking-[0.18em] mb-3">
            Édition No. 03 · Colour, Scent &amp; Care
          </p>
          <h1 className="text-5xl sm:text-7xl font-medium tracking-tight leading-[0.95]">
            El color de ser tú.
          </h1>
          <p className="mt-6 text-base sm:text-lg leading-relaxed max-w-lg text-[#F2F1F6]/90">
            Mueve el cursor de izquierda a derecha para cambiar la luz y los
            fotogramas del fondo; mantén el centro para congelar el instante.
          </p>
          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              href="/productos"
              data-hit
              className="inline-flex items-center gap-2 rounded-full bg-[#F2F1F6] text-[#161826] px-6 py-3 text-sm font-medium hover:opacity-85 transition-opacity"
            >
              Explorar catálogo ↗
            </Link>
            <Link
              href="/colecciones"
              data-hit
              className="inline-flex items-center gap-2 rounded-full border border-[#F2F1F6]/50 px-6 py-3 text-sm font-medium hover:bg-[#F2F1F6]/10 transition-colors"
            >
              Ver colecciones
            </Link>
          </div>
        </div>

        {/* Modelo 3D del labial con su muestrario */}
        <div data-hit className="relative z-30">
          <LipstickScene />
        </div>
      </div>

      {/* Mira telescópica personalizada en escritorio */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="hidden lg:block fixed left-1/2 top-1/2 z-50 pointer-events-none text-[#A81208] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-150"
      >
        <svg
          width="46"
          height="46"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="24" cy="24" r="21" />
          <path d="M24 9V39" />
          <path d="M9 24H39" />
        </svg>
      </div>
    </section>
  );
}