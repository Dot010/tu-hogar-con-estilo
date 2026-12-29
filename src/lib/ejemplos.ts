/*
  Produtos de exemplo. Aparecem enquanto o Sanity não está configurado,
  e o script "npm run sembrar" usa esta mesma lista para preencher o painel.
*/
import type { Ajustes, Categoria, Producto } from "./tipos";
import type { TipoIlustracion } from "../components/Ilustracion";

export const CATEGORIAS: Categoria[] = [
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

export const PRODUCTOS: Producto[] = [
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

/** Informações da loja de exemplo (o assistente usa enquanto o painel não estiver configurado). */
export const AJUSTES: Ajustes = {
  envios: "Envíos a todo Uruguay. (Ejemplo: cambiar en el panel)",
  pagos: "Transferencia bancaria o Mercado Pago. (Ejemplo: cambiar en el panel)",
  retiro: "Se puede retirar coordinando por WhatsApp. (Ejemplo: cambiar en el panel)",
  horario: "Lunes a sábado de 10 a 19 h. (Ejemplo: cambiar en el panel)",
  metodosPago: ["transferencia", "mercadopago", "pix", "efectivo"],
  paisesEnvio: ["UY", "BR"],
};
