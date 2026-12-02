import { BRAND_THEME, FINISHES, PILLARS, SHADES } from "../data/marea-data";
import { FREYA_MAKEUP_PRODUCTS } from "./products";

export function getHomePayload() {
  return {
    ok: true,
    updatedAt: new Date().toISOString(),
    brand: BRAND_THEME,
    pillars: PILLARS,
    finishes: FINISHES,
    shades: SHADES,
    products: FREYA_MAKEUP_PRODUCTS,
    apk: {
      version: "1.0.0",
      fileName: "freya-solitario.apk",
      downloadUrl: "/downloads/freya-solitario.apk",
    },
  };
}