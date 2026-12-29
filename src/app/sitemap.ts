import type { MetadataRoute } from "next";
import { getProductos } from "@/lib/catalogo";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/* Lista de páginas para o Google: a inicial e cada produto. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productos = await getProductos();
  return [
    { url: SITE, changeFrequency: "weekly", priority: 1 },
    ...productos.map((p) => ({ url: `${SITE}/productos/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
