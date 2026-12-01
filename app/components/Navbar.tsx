"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Grand_Hotel } from "next/font/google";

const fontBrand = Grand_Hotel({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const BRAND_FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Grand+Hotel&display=swap');

.font-brand-safe {
  font-family: ${fontBrand.style.fontFamily}, 'Grand Hotel', cursive;
}
`;

const LEFT_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/productos", label: "Productos" },
];

const RIGHT_LINKS = [
  { href: "/colecciones", label: "Colecciones" },
  { href: "/nosotros", label: "Nosotros" },
];

const ALL_LINKS = [...LEFT_LINKS, ...RIGHT_LINKS];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);
  const toggleMenu = () => setOpen((prev) => !prev);

  const isHome = pathname === "/";

  const pillClass = (href: string) => {
    const active = pathname === href;
    return `rounded-full px-4 py-1.5 text-sm tracking-wide transition-all duration-300 ${
      active
        ? "bg-[#9e1b24] text-white shadow-sm"
        : "text-ink/70 hover:bg-rouge/10 hover:text-rouge"
    }`;
  };

  return (
    <header
      className={`relative z-50 px-4 pt-4 md:px-8 ${
        isHome ? "bg-white" : "bg-transparent"
      }`}
    >
      <style>{BRAND_FONT_CSS}</style>

      <div
        className={`mx-auto w-full max-w-7xl rounded-[1.75rem] border border-ink/10 transition-colors duration-300 ${
          isHome
            ? "bg-white shadow-none"
            : "bg-bone/80 backdrop-blur-xl shadow-[0_8px_30px_-18px_rgba(92,19,34,0.3)]"
        }`}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-3 py-1 md:px-5 md:py-1.5">
          {/* Izquierda: links (escritorio) / botón menú (móvil) */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center justify-start gap-1"
          >
            {LEFT_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={pillClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-full hover:bg-rouge/10 transition-colors"
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-full bg-ink transition-all duration-300 ${
                  open ? "top-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1/2 h-px w-full bg-ink transition-opacity duration-300 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 h-px w-full bg-ink transition-all duration-300 ${
                  open ? "top-1/2 -rotate-45" : "top-full"
                }`}
              />
            </span>
          </button>

          {/* Centro: nombre de la marca con aire inferior para la "y" */}
          <Link
            href="/"
            onClick={closeMenu}
            aria-label="Freya, ir al inicio"
            className="group flex items-center justify-center px-6 md:px-12"
          >
            <span className="font-brand-safe block pt-1 text-[1.45rem] leading-tight tracking-normal text-[#9e1b24] transition-all duration-500 group-hover:scale-105 group-hover:text-[#5c1322] md:text-[1.75rem]">
              Freya
            </span>
          </Link>

          {/* Derecha: links (escritorio) */}
          <nav
            aria-label="Navegación secundaria"
            className="hidden md:flex items-center justify-end gap-1"
          >
            {RIGHT_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={pillClass(link.href)}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Espaciador para centrar el nombre en móvil */}
          <span className="md:hidden" aria-hidden="true" />
        </div>

        {/* Menú móvil desplegable */}
        <div
          id="menu-movil"
          aria-hidden={!open}
          className={`md:hidden overflow-hidden px-3 transition-all duration-500 ease-out ${
            open
              ? "visible max-h-96 opacity-100 pb-3"
              : "invisible max-h-0 opacity-0 pb-0"
          }`}
        >
          <ul className="flex flex-col gap-1 border-t border-ink/10 pt-3">
            {ALL_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex items-center justify-between rounded-full px-5 py-3 text-base transition-colors ${
                      active
                        ? "bg-[#9e1b24] text-white"
                        : "text-ink hover:bg-rouge/10 hover:text-rouge"
                    }`}
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className={active ? "" : "opacity-40"}
                    >
                      ↗
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
}