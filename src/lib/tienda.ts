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

/** Formata preço em pesos uruguaios: $U 1.290 */
export function precio(valor: number) {
  return `$U ${valor.toLocaleString("es-UY")}`;
}

/** Link do WhatsApp com mensagem pronta. Sem número configurado, abre o WhatsApp para a pessoa escolher o contato. */
export function linkWhatsapp(mensaje: string) {
  const texto = encodeURIComponent(mensaje);
  return TIENDA.whatsapp ? `https://wa.me/${TIENDA.whatsapp}?text=${texto}` : `https://wa.me/?text=${texto}`;
}
