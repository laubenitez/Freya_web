"use client";

import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";

type From = "up" | "down" | "left" | "right" | "zoom";

// Clases completas (Tailwind no detecta nombres armados dinámicamente).
const HIDDEN: Record<From, string> = {
  up: "translate-y-10",
  down: "-translate-y-10",
  left: "-translate-x-10",
  right: "translate-x-10",
  zoom: "scale-90",
};

/**
 * Anima su contenido (fade + desplazamiento) cuando entra en pantalla.
 * Respeta `prefers-reduced-motion`: en ese caso se muestra de inmediato.
 */
export default function Reveal({
  children,
  delay = 0,
  from = "up",
  className = "",
  as = "div",
}: {
  children: ReactNode;
  /** Retraso en ms, útil para escalonar elementos. */
  delay?: number;
  from?: From;
  className?: string;
  as?: ElementType;
}) {
  const Component = as;
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Component
      ref={ref}
      className={`transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
        shown
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : `opacity-0 ${HIDDEN[from]}`
      } ${className}`}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {children}
    </Component>
  );
}