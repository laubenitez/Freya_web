"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import type { Product } from "@/app/services/products";

interface PokerDeckGridProps {
  products: Product[];
}

export default function PokerDeckGrid({ products }: PokerDeckGridProps) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [liked, setLiked] = useState(false);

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
      radial-gradient(ellipse at 20% 15%, rgba(145,35,52,0.55), transparent 45%),
      radial-gradient(ellipse at 80% 85%, rgba(20,0,5,0.65), transparent 50%),
      radial-gradient(ellipse at 50% 50%, #60101f 0%, #350710 75%)
    `,
  };

  return (
    <>
      {/* MAZO DE CARTAS REALISTAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-7">
        {products.map((product) => {
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => openProduct(product)}
              aria-label={`Ver ${product.title}`}
              className="group relative w-full aspect-[2.5/3.6] rounded-[1.4rem] overflow-hidden p-[11px] text-left cursor-pointer transition-all duration-500 hover:-translate-y-3 hover:rotate-[0.8deg] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c18a70]"
              style={{
                ...velvetTexture,
                boxShadow:
                  "0 15px 35px rgba(35,0,8,0.25), inset 0 1px 2px rgba(255,255,255,0.12)",
              }}
            >
              {/* Textura exterior de terciopelo */}
              <div className="absolute inset-0 opacity-50 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.13),transparent_50%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(130deg,transparent_30%,rgba(0,0,0,0.18)_50%,transparent_75%)]" />
              </div>

              {/* Cinta decorativa */}
              <div className="absolute -left-12 bottom-12 w-48 h-5 rotate-[-35deg] bg-gradient-to-b from-[#c8102e] via-[#9b111e] to-[#580814] shadow-lg opacity-90 pointer-events-none z-0" />

              {/* Papel de la carta */}
              <div
                className="relative z-10 h-full w-full rounded-[1.05rem] overflow-hidden border border-[#dfd2c2]/85 flex flex-col justify-between p-4"
                style={{
                  ...paperTexture,
                  boxShadow:
                    "0 5px 15px rgba(25,0,5,0.22), inset 0 0 18px rgba(130,85,48,0.035)",
                }}
              >
                {/* Marco interior fino */}
                <div className="absolute inset-[7px] rounded-[0.85rem] border border-[#b8957c]/30 pointer-events-none" />

                {/* Esquina superior izquierda */}
                <div className="relative z-20 flex flex-col items-start leading-none text-[#8e1d2b]">
                  <span className="font-serif text-2xl font-bold">A</span>
                  <span className="text-xl -mt-0.5">♥</span>
                </div>

                {/* Contenido central */}
                <div className="relative z-20 flex flex-col items-center justify-center px-2">
                  {/* Imagen del producto con Image y tamaño fijo */}
                  <div className="w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center">
                    <Image
                      src={product.thumbnail ?? ""}
                      alt={product.title}
                      width={160}
                      height={160}
                      unoptimized
                      className="w-32 h-32 sm:w-36 sm:h-36 object-contain transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  </div>

                  {/* Nombre del producto */}
                  <h3 className="font-serif text-lg text-center leading-tight text-[#50151b] mt-2 line-clamp-2">
                    {product.title}
                  </h3>

                  {/* Separador */}
                  <div className="flex items-center gap-2 my-2.5">
                    <span className="w-7 h-px bg-[#b38a70]" />
                    <span className="text-[#9e1b24] text-xs">♥</span>
                    <span className="w-7 h-px bg-[#b38a70]" />
                  </div>

                  {/* Precio */}
                  <span className="font-serif text-xl text-[#8e1d2b]">
                    ${product.price.toFixed(2)}
                  </span>
                </div>

                {/* Esquina inferior derecha invertida */}
                <div className="relative z-20 flex flex-col items-end leading-none text-[#8e1d2b] rotate-180 self-end">
                  <span className="font-serif text-2xl font-bold">A</span>
                  <span className="text-xl -mt-0.5">♥</span>
                </div>
              </div>
            </button>
          );
        })}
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