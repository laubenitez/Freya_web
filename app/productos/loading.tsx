// app/productos/loading.tsx
export default function LoadingProductos() {
  return (
    <section className="max-w-6xl mx-auto px-6 md:px-12 py-20">
      <p className="text-xs uppercase tracking-[0.16em] text-rouge mb-2">
        Un momento...
      </p>
      <h2 className="text-2xl font-medium text-muted">
        Cargando rituales de color...
      </h2>
    </section>
  );
}