import { cacheLife, cacheTag } from "next/cache";
import { defineQuery } from "next-sanity";
import { client } from "@/sanity/client";
import type { TipoIlustracion } from "@/components/Ilustracion";
import { AJUSTES, CATEGORIAS, PRODUCTOS } from "./ejemplos";
import type { Ajustes, Categoria, Producto } from "./tipos";

export type { Ajustes, Categoria, Imagen, Producto } from "./tipos";

/*
  De onde vêm os produtos:
  - com o Sanity configurado (.env.local), do painel da Yennifer;
  - sem ele, dos produtos de exemplo (src/lib/ejemplos.ts).
  As páginas não precisam saber qual dos dois está sendo usado.

  Cache: cada consulta fica guardada por alguns minutos (cacheLife "minutes").
  Quando a Yennifer publica algo, o webhook /api/revalidar limpa a tag "sanity"
  e a mudança aparece na hora.
*/

const CAMPOS_PRODUCTO = `
  "slug": slug.current,
  nombre,
  "categoria": categoria->slug.current,
  precio,
  "descripcion": coalesce(descripcion, ""),
  medidas,
  "stock": select(controlarStock == true => coalesce(stock, 0), null),
  "destacado": coalesce(destacado, false),
  "imagenes": coalesce(imagenes[defined(asset)]{ "url": asset->url, "alt": coalesce(alt, "") }, []),
  ilustracion
`;

const qCategorias = defineQuery(`*[_type == "categoria" && defined(slug.current)] | order(orden asc, nombre asc){ "slug": slug.current, nombre }`);
const qProductos = defineQuery(`*[_type == "producto" && defined(slug.current)] | order(destacado desc, _createdAt desc){ ${CAMPOS_PRODUCTO} }`);
const qProducto = defineQuery(`*[_type == "producto" && slug.current == $slug][0]{ ${CAMPOS_PRODUCTO} }`);
const qAjustes = defineQuery(`*[_id == "ajustes"][0]{ envios, pagos, horario, retiro, metodosPago, paisesEnvio }`);

type ProductoSanity = Omit<Producto, "ilustracion" | "medidas" | "imagenes"> & {
  medidas: string | null;
  imagenes: { url: string; alt: string }[] | null;
  ilustracion: { tipo: string; color: string; fondo: string } | null;
};

function normalizar(p: ProductoSanity): Producto {
  return {
    ...p,
    medidas: p.medidas ?? undefined,
    imagenes: p.imagenes ?? [],
    ilustracion: p.ilustracion ? { ...p.ilustracion, tipo: p.ilustracion.tipo as TipoIlustracion } : undefined,
  };
}

export async function getCategorias(): Promise<Categoria[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!client) return CATEGORIAS;
  return client.fetch<Categoria[]>(qCategorias);
}

export async function getProductos(): Promise<Producto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!client) return PRODUCTOS;
  const lista = await client.fetch<ProductoSanity[]>(qProductos);
  return lista.map(normalizar);
}

export async function getProducto(slug: string): Promise<Producto | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!client) return PRODUCTOS.find((p) => p.slug === slug) ?? null;
  const p = await client.fetch<ProductoSanity | null>(qProducto, { slug });
  return p ? normalizar(p) : null;
}

const AJUSTES_VACIOS: Ajustes = {
  envios: "",
  pagos: "",
  horario: "",
  retiro: "",
  metodosPago: ["transferencia", "mercadopago", "efectivo"],
  paisesEnvio: ["UY"],
};

export async function getAjustes(): Promise<Ajustes> {
  "use cache";
  cacheLife("minutes");
  cacheTag("sanity");
  if (!client) return AJUSTES;
  const a = await client.fetch<Partial<Ajustes> | null>(qAjustes);
  // Campo vazio no painel = usa o padrão (uma lista vazia também).
  const preenchidos = Object.entries(a ?? {}).filter(([, v]) => v != null && !(Array.isArray(v) && v.length === 0));
  return { ...AJUSTES_VACIOS, ...Object.fromEntries(preenchidos) };
}

/** Texto curto do estoque para mostrar na página do produto. */
export function textoStock(stock: number | null) {
  if (stock === null) return null;
  if (stock <= 0) return "Sin stock por ahora";
  if (stock <= 3) return stock === 1 ? "Queda 1 unidad" : `Quedan ${stock} unidades`;
  return "En stock";
}
