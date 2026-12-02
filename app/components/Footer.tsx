"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grand_Hotel } from "next/font/google";

const fontBrand = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const FOOTER_FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');

.font-footer-brand {
  font-family: ${fontBrand.style.fontFamily}, 'Grand Hotel', cursive;
}
`;

const EXPLORE_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/nosotros", label: "Nosotros" },
];

export default function Footer() {
  const pathname = usePathname();
  const waveBg = pathname === "/productos" ? "bg-[#faf6f1]" : "bg-[#f5efe6]";
  // En la sección "Nosotros" el footer va sin onda
  const showWave = pathname !== "/nosotros";

  return (
    <footer className="relative mt-auto bg-white text-ink">
      <style>{FOOTER_FONT_CSS}</style>

      {/* División superior: onda blanca sobre el color exacto de cada página */}
      {showWave && (
        <div
          aria-hidden="true"
          className={`w-full overflow-hidden leading-none ${waveBg} pointer-events-none`}
        >
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="block w-full h-16 sm:h-24 md:h-28"
          >
            <path
              d="M0,76 C360,18 1080,118 1440,42 L1440,120 L0,120 Z"
              fill="#ffffff"
            />
          </svg>
        </div>
      )}

      {/* Contenido del footer en blanco */}
      <div className="px-6 md:px-12 pt-6 pb-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
          {/* Columna 1: Identidad Freya */}
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              aria-label="Freya, ir al inicio"
              className="inline-block group"
            >
              <span className="font-footer-brand block text-4xl leading-tight text-[#9e1b24] transition-colors duration-300 group-hover:text-[#5c1322]">
                Freya
              </span>
            </Link>
            <p className="text-sm text-ink/80 max-w-xs leading-relaxed">
              El color de ser tú. Fórmulas versátiles con pigmentos vivos y
              texturas cómodas pensadas para tu rutina real.
            </p>
            <div className="pt-2">
              <Link
                href="/productos"
                className="inline-flex items-center gap-2 rounded-full bg-[#9e1b24] text-white px-5 py-2 text-xs font-medium tracking-wide hover:bg-[#5c1322] transition-colors"
              >
                Explorar colección <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          {/* Columna 2: Navegación */}
          <div className="md:col-span-3 flex flex-col gap-2.5 text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#9e1b24] font-medium mb-1">
              Explora
            </span>
            {EXPLORE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-ink/75 hover:text-[#9e1b24] transition-colors w-fit"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Columna 3: Contacto y redes */}
          <div className="md:col-span-4 flex flex-col gap-2.5 text-sm">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#9e1b24] font-medium mb-1">
              Hablemos
            </span>
            <a
              href="mailto:hola@freya.beauty"
              className="text-ink/75 hover:text-[#9e1b24] transition-colors w-fit"
            >
              hola@freya.beauty
            </a>
            <a
              href="#instagram"
              className="inline-flex items-center gap-1 text-ink/75 hover:text-[#9e1b24] transition-colors w-fit"
            >
              Instagram <span aria-hidden="true">↗</span>
            </a>
            <a
              href="#tiktok"
              className="inline-flex items-center gap-1 text-ink/75 hover:text-[#9e1b24] transition-colors w-fit"
            >
              TikTok <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Barra legal inferior */}
        <div className="max-w-7xl mx-auto pt-6 border-t border-ink/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-muted">
          <span>© 2026 Freya Beauty. Todos los derechos reservados.</span>
          <span>Libre de crueldad animal · Hecho con intención</span>
        </div>
      </div>
    </footer>
  );
}