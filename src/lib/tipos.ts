import type { TipoIlustracion } from "../components/Ilustracion";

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

/** Informações da loja que a Yennifer edita no painel ("Ajustes de la tienda"). */
export type Ajustes = {
  envios: string;
  pagos: string;
  horario: string;
  retiro: string;
  /** Formas de pagamento que aparecem em "Finalizar pedido" */
  metodosPago: ("transferencia" | "mercadopago" | "efectivo" | "pix")[];
  /** Países para onde a loja envia */
  paisesEnvio: ("UY" | "BR")[];
};
