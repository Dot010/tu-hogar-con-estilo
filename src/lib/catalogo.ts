import { cacheLife } from "next/cache";
import type { TipoIlustracion } from "@/components/Ilustracion";

export type Categoria = {
  slug: string;
  nombre: string;
};

export type Imagen = {
  url: string;
  alt: string;
};

export type Producto = {
  slug: string;
  nombre: string;
  categoria: string; // slug da categoria
  precio: number; // em pesos uruguaios
  descripcion: string;
  medidas?: string;
  /** null = a loja não controla estoque desse produto */
  stock: number | null;
  destacado: boolean;
  imagenes: Imagen[];
  /** Desenho usado enquanto o produto não tem foto */
  ilustracion?: { tipo: TipoIlustracion; color: string; fondo: string };
};

/*
  Por enquanto os produtos são de exemplo e ficam aqui no código.
  Na parte 4 (Sanity), estas funções passam a buscar os produtos do painel,
  sem mudar nada nas páginas.
*/

const CATEGORIAS: Categoria[] = [
  { slug: "living", nombre: "Living" },
  { slug: "dormitorio", nombre: "Dormitorio" },
  { slug: "cocina", nombre: "Cocina" },
  { slug: "plantas", nombre: "Plantas" },
];

const P = (
  slug: string,
  nombre: string,
  categoria: string,
  precio: number,
  tipo: TipoIlustracion,
  color: string,
  fondo: string,
  descripcion: string,
  extra: Partial<Producto> = {},
): Producto => ({
  slug,
  nombre,
  categoria,
  precio,
  descripcion,
  stock: null,
  destacado: false,
  imagenes: [],
  ilustracion: { tipo, color, fondo },
  ...extra,
});

const PRODUCTOS: Producto[] = [
  P("jarron-duna", "Jarrón Duna", "living", 1290, "vaso", "#b08d6e", "#f4efe9", "Cerámica mate hecha a mano, ideal con ramas secas o flores de estación.", { medidas: "28 cm de alto", stock: 6, destacado: true }),
  P("lampara-lume", "Lámpara Lume", "dormitorio", 2450, "luminaria", "#2a2a2a", "#f1ede8", "Luz cálida y suave para la mesa de luz. Lámpara LED incluida.", { medidas: "40 cm de alto", stock: 3, destacado: true }),
  P("almohadon-trama", "Almohadón Trama", "living", 890, "almofada", "#9c948c", "#f4efe9", "Funda de algodón con cierre y relleno de fibra.", { medidas: "45 × 45 cm", stock: 12 }),
  P("silla-nido", "Silla Nido", "living", 6900, "cadeira", "#b08d6e", "#efeae4", "Asiento tapizado y patas de madera maciza.", { medidas: "80 × 52 × 50 cm", stock: 2, destacado: true }),
  P("espejo-sol", "Espejo Sol", "dormitorio", 3200, "espelho", "#c2a27f", "#f6f2ec", "Marco metálico dorado mate. Viene listo para colgar.", { medidas: "60 cm de diámetro", stock: 4 }),
  P("costilla-de-adan", "Costilla de Adán", "plantas", 1150, "planta", "#7d8f6e", "#eef0ea", "Fácil de cuidar, va bien a media sombra. Incluye maceta de cerámica.", { stock: 5, destacado: true }),
  P("reloj-aurora", "Reloj Aurora", "cocina", 1590, "relogio", "#2a2a2a", "#f4efe9", "Silencioso, sin el tic tac. Funciona con una pila AA.", { medidas: "30 cm de diámetro", stock: 7 }),
  P("taza-barro", "Taza Barro", "cocina", 490, "caneca", "#c49a7c", "#f6efe8", "Cerámica esmaltada, apta para microondas y lavavajillas.", { medidas: "350 ml", stock: 20 }),
  P("manta-sierra", "Manta Sierra", "dormitorio", 2190, "manta", "#9c948c", "#f1ede8", "Tejido grueso, perfecta para el pie de la cama.", { medidas: "130 × 170 cm", stock: 0 }),
  P("vela-ambar", "Vela Ámbar", "living", 690, "vela", "#d6b99c", "#f6f1ea", "Cera de soja con aroma a vainilla. 40 horas de duración.", { stock: 15 }),
  P("potus", "Potus", "plantas", 780, "planta", "#8fa07e", "#eef0ea", "Planta colgante, linda en estantes altos.", { stock: 8 }),
  P("set-de-tazas", "Set de tazas", "cocina", 1390, "caneca", "#2a2a2a", "#f1ede8", "Cuatro tazas de cerámica esmaltada en tonos neutros.", { stock: 3 }),
];

export async function getCategorias(): Promise<Categoria[]> {
  "use cache";
  cacheLife("minutes");
  return CATEGORIAS;
}

export async function getProductos(): Promise<Producto[]> {
  "use cache";
  cacheLife("minutes");
  return PRODUCTOS;
}

export async function getProducto(slug: string): Promise<Producto | null> {
  "use cache";
  cacheLife("minutes");
  return PRODUCTOS.find((p) => p.slug === slug) ?? null;
}

/** Texto curto do estoque para mostrar na página do produto. */
export function textoStock(stock: number | null) {
  if (stock === null) return null;
  if (stock <= 0) return "Sin stock por ahora";
  if (stock <= 3) return stock === 1 ? "Queda 1 unidad" : `Quedan ${stock} unidades`;
  return "En stock";
}
