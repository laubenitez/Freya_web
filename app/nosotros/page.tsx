import Link from "next/link";

export default function NosotrosPage() {
  return (
    <section className="max-w-4xl mx-auto px-6 md:px-12 py-20">
      <p className="text-xs uppercase tracking-[0.16em] text-rouge mb-3">
        Un poco sobre nosotras
      </p>
      <h1 className="text-4xl sm:text-5xl font-medium tracking-tight mb-5">
        No es para <em className="font-serif italic text-rouge">ocultarte.</em>
      </h1>
      <p className="text-muted text-base leading-relaxed mb-4">
        Es para jugar, explorar y encontrarte en cada versión. Marea nace de una
        idea sencilla: el maquillaje no te transforma, te acompaña.
      </p>
      <p className="text-muted text-base leading-relaxed mb-8">
        Por eso creamos fórmulas amables con tu piel y colores que no siguen
        reglas. Solo las tuyas.
      </p>
      <Link href="/productos" className="text-sm font-medium text-rouge hover:underline">
        Conoce nuestros productos <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}