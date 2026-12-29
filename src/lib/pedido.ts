/*
  Pedido: os dados do formulário de "Finalizar pedido" e a mensagem
  que vai para o WhatsApp da loja. Sem React, para dar para testar fácil.
*/
import { precio, urlProducto } from "./tienda";
import { ESTADOS_BR, PAISES, soloDigitos, type Pais } from "./direcciones";

export type ItemPedido = { slug: string; nombre: string; precio: number; cantidad: number };

export type MetodoPago = "transferencia" | "mercadopago" | "efectivo" | "pix";

export const METODOS_PAGO: Record<MetodoPago, { nombre: string; detalle: string }> = {
  transferencia: { nombre: "Transferencia bancaria", detalle: "Te pasamos los datos de la cuenta por WhatsApp." },
  mercadopago: { nombre: "Mercado Pago", detalle: "Te enviamos el link de pago por WhatsApp." },
  efectivo: { nombre: "Efectivo", detalle: "Pagás al retirar el pedido." },
  pix: { nombre: "Pix", detalle: "Te pasamos la clave Pix y el valor en reales por WhatsApp." },
};

export type DatosPedido = {
  nombre: string;
  telPais: Pais;
  telefono: string;
  email: string;
  entrega: "envio" | "retiro";
  pais: Pais;
  // Uruguay
  departamento: string;
  ciudad: string;
  barrio: string;
  calle: string;
  numero: string;
  complemento: string;
  codigoPostal: string;
  // Brasil (usa também ciudad, barrio, calle, numero, complemento)
  cep: string;
  estado: string;
  referencias: string;
  pago: MetodoPago | "";
  notas: string;
};

export const DATOS_INICIALES: DatosPedido = {
  nombre: "",
  telPais: "UY",
  telefono: "",
  email: "",
  entrega: "envio",
  pais: "UY",
  departamento: "",
  ciudad: "",
  barrio: "",
  calle: "",
  numero: "",
  complemento: "",
  codigoPostal: "",
  cep: "",
  estado: "",
  referencias: "",
  pago: "",
  notas: "",
};

export type Errores = Partial<Record<keyof DatosPedido, string>>;

/** Confere os campos obrigatórios. As mensagens aparecem embaixo de cada campo. */
export function validar(d: DatosPedido, metodos: MetodoPago[]): Errores {
  const e: Errores = {};
  const tel = soloDigitos(d.telefono);
  if (d.nombre.trim().length < 3) e.nombre = "Escribí tu nombre y apellido.";
  if (d.telPais === "UY" && !/^0?9\d{7}$|^0?[24]\d{7}$/.test(tel)) e.telefono = "Revisá el número (ej.: 091 234 567).";
  if (d.telPais === "BR" && !/^\d{10,11}$/.test(tel)) e.telefono = "Revisá el número con DDD (ej.: 55 99123-4567).";
  if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Revisá el email.";

  if (d.entrega === "envio") {
    if (d.pais === "UY") {
      if (!d.departamento) e.departamento = "Elegí el departamento.";
      if (!d.ciudad.trim()) e.ciudad = "Escribí la ciudad o localidad.";
      if (!d.calle.trim()) e.calle = "Escribí la calle.";
      if (!d.numero.trim()) e.numero = "Escribí el número (o S/N).";
      if (d.codigoPostal.trim() && !/^\d{5}$/.test(d.codigoPostal.trim())) e.codigoPostal = "El código postal tiene 5 números.";
    } else {
      if (soloDigitos(d.cep).length !== 8) e.cep = "O CEP tem 8 números.";
      if (!d.calle.trim()) e.calle = "Escreva a rua.";
      if (!d.numero.trim()) e.numero = "Escreva o número (ou S/N).";
      if (!d.barrio.trim()) e.barrio = "Escreva o bairro.";
      if (!d.ciudad.trim()) e.ciudad = "Escreva a cidade.";
      if (!d.estado) e.estado = "Escolha o estado.";
    }
  }

  if (!d.pago || !metodos.includes(d.pago)) e.pago = "Elegí cómo vas a pagar.";
  else if (d.pago === "efectivo" && d.entrega !== "retiro") e.pago = "El efectivo es solo para retiro.";
  return e;
}

/** +598 91 234 567 / +55 55 99123-4567 */
export function telefonoCompleto(d: Pick<DatosPedido, "telPais" | "telefono">) {
  let t = soloDigitos(d.telefono);
  if (d.telPais === "UY") {
    t = t.replace(/^0/, "");
    return `+598 ${t.slice(0, 2)} ${t.slice(2, 5)} ${t.slice(5)}`.trim();
  }
  return `+55 ${t.slice(0, 2)} ${t.slice(2, -4)}-${t.slice(-4)}`;
}

/** Endereço em linhas, no formato de cada país. */
export function lineasDireccion(d: DatosPedido): string[] {
  const comp = d.complemento.trim();
  if (d.pais === "UY") {
    return [
      `${d.calle.trim()} ${d.numero.trim()}${comp ? `, ${comp}` : ""}`,
      [d.barrio.trim(), d.ciudad.trim(), d.departamento].filter(Boolean).join(", "),
      `${d.codigoPostal.trim() ? `CP ${d.codigoPostal.trim()} · ` : ""}${PAISES.UY.nombre}`,
    ];
  }
  const uf = ESTADOS_BR.find(([s]) => s === d.estado)?.[0] ?? d.estado;
  return [
    `${d.calle.trim()}, ${d.numero.trim()}${comp ? ` - ${comp}` : ""}`,
    `${d.barrio.trim()}, ${d.ciudad.trim()} - ${uf}`,
    `CEP ${d.cep} · ${PAISES.BR.nombre}`,
  ];
}

/** Código curto para a loja e a cliente falarem do mesmo pedido. */
export function nuevoCodigo() {
  const letras = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let c = "";
  for (let i = 0; i < 5; i++) c += letras[Math.floor(Math.random() * letras.length)];
  return `TH-${c}`;
}

export function mensajeWhatsapp(
  codigo: string,
  items: ItemPedido[],
  d: DatosPedido,
  extra: { pagoSimulado?: boolean } = {},
) {
  const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const pago = d.pago ? METODOS_PAGO[d.pago].nombre : "";
  const linhas: (string | null)[] = [
    `Hola! Quiero hacer este pedido (${codigo}):`,
    "",
    ...items.flatMap((i) => [`• ${i.cantidad} × ${i.nombre} — ${precio(i.precio * i.cantidad)}`, `  ${urlProducto(i.slug)}`]),
    "",
    `Subtotal: ${precio(subtotal)}`,
    d.entrega === "envio" ? "Envío: a coordinar" : null,
    "",
    `*Entrega:* ${d.entrega === "envio" ? "Envío a domicilio" : "Retiro"}`,
    ...(d.entrega === "envio" ? lineasDireccion(d) : []),
    d.referencias.trim() ? `Referencias: ${d.referencias.trim()}` : null,
    "",
    `*Pago:* ${pago}${extra.pagoSimulado ? " — aprobado (SIMULACIÓN, no se cobró)" : ""}`,
    "",
    `*Nombre:* ${d.nombre.trim()}`,
    `*Teléfono:* ${telefonoCompleto(d)}`,
    d.email.trim() ? `*Email:* ${d.email.trim()}` : null,
    d.notas.trim() ? `*Notas:* ${d.notas.trim()}` : null,
  ];
  return linhas
    .filter((l) => l !== null)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}
