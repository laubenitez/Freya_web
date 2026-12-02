import Link from "next/link";

export default function DescargarAppPage() {
  return (
    <main className="min-h-screen bg-[#f5efe6] text-ink px-6 md:px-12 py-24 flex items-center justify-center">
      <div className="max-w-xl w-full rounded-3xl bg-white/90 border border-ink/10 p-8 md:p-12 shadow-sm space-y-6">
        <p className="text-xs uppercase tracking-[0.18em] text-rouge">
          Freya App · Android APK
        </p>

        <h1 className="text-4xl sm:text-5xl font-medium tracking-tight leading-tight">
          Lleva <span className="italic text-rouge">Freya</span> y el{" "}
          <span className="italic text-rouge">Solitario</span> en tu bolsillo.
        </h1>

        <p className="text-sm sm:text-base text-muted leading-relaxed">
          Explora todo nuestro catálogo de maquillaje sincronizado en tiempo
          real y disfruta una edición especial de <strong>Solitario</strong>{" "}
          inspirada en la baraja y los tonos de Freya.
        </p>

        <div className="rounded-2xl bg-[#f5efe6] p-5 space-y-2 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Versión</span>
            <span className="font-medium">1.0.0 (Android)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Incluye</span>
            <span className="font-medium">Catálogo Freya + Juego Solitario</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Archivo</span>
            <span className="font-medium">freya-solitario.apk</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href="/downloads/freya-solitario.apk"
            download
            className="inline-flex justify-center items-center gap-2 rounded-full bg-[#9e1b24] text-white px-7 py-3.5 text-sm font-medium hover:bg-[#5c1322] transition-colors"
          >
            Descargar APK ahora <span aria-hidden="true">↓</span>
          </a>
          <Link
            href="/"
            className="inline-flex justify-center items-center rounded-full border border-ink/20 px-6 py-3.5 text-sm hover:border-rouge hover:text-rouge transition-colors"
          >
            Volver al inicio
          </Link>
        </div>

        <div className="border-t border-ink/10 pt-4 text-xs text-muted space-y-1">
          <p className="font-medium text-ink">¿Cómo instalar en Android?</p>
          <p>1. Descarga el archivo <strong>freya-solitario.apk</strong>.</p>
          <p>2. Ábrelo desde tus notificaciones o la carpeta Descargas.</p>
          <p>3. Permite la instalación desde tu navegador si el sistema lo solicita.</p>
        </div>
      </div>
    </main>
  );
}