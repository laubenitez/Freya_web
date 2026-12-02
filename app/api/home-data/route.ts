import { NextResponse } from "next/server";
// Ajusta el nombre del archivo si dentro de app/data/ se llama distinto (ej. "../data/products")
import { FREYA_MAKEUP_PRODUCTS } from "../../services/products";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      updatedAt: new Date().toISOString(),
      brand: {
        name: "Freya",
        tagline: "El color de ser tú.",
        colors: {
          backgroundLight: "#FFFFFF",
          backgroundBone: "#F5EFE6",
          rouge: "#9E1B24",
          wine: "#5C1322",
          petal: "#F3B8BD",
        },
      },
      products: FREYA_MAKEUP_PRODUCTS,
      apk: {
        version: "1.0.0",
        fileName: "freya-solitario.apk",
        downloadUrl: "/downloads/freya-solitario.apk",
      },
    },
    { status: 200, headers: CORS_HEADERS }
  );
}