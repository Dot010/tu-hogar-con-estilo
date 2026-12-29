/**
 * Dados fixos da loja. O número do WhatsApp vem do .env (NEXT_PUBLIC_WHATSAPP),
 * só com números e código do país, por exemplo 59899123456.
 * Na parte do Sanity, estes dados passam a vir do painel ("Ajustes de la tienda").
 */
export const TIENDA = {
  nombre: "Tu Hogar con Estilo",
  duena: "Yennifer Silva",
  instagram: "https://www.instagram.com/tuhogarconestilo_uy",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "",
  moneda: "UYU",
};

/** Endereço completo de um produto, para mandar no WhatsApp. */
export function urlProducto(slug: string) {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${site}/productos/${slug}`;
}

/** Formata preço em pesos uruguaios: $U 1.290 */
export function precio(valor: number) {
  return `$U ${valor.toLocaleString("es-UY")}`;
}

/** Link do WhatsApp com mensagem pronta. Sem número configurado, abre o WhatsApp para a pessoa escolher o contato. */
export function linkWhatsapp(mensaje: string) {
  const texto = encodeURIComponent(mensaje);
  return TIENDA.whatsapp ? `https://wa.me/${TIENDA.whatsapp}?text=${texto}` : `https://wa.me/?text=${texto}`;
}

/** Número do WhatsApp para mostrar: 59899123456 → +598 99 123 456 */
export function telefonoVisible(numero = TIENDA.whatsapp) {
  if (/^598\d{8}$/.test(numero)) {
    const r = numero.slice(3);
    return `+598 ${r.slice(0, 2)} ${r.slice(2, 5)} ${r.slice(5)}`;
  }
  return numero ? `+${numero}` : "";
}
