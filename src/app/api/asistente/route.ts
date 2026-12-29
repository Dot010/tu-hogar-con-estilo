import { getAjustes, getCategorias, getProductos } from "@/lib/catalogo";
import { responder, type Mensaje } from "@/lib/asistente";

/*
  POST /api/asistente  { mensajes: [{ role: "user" | "assistant", content: "..." }] }
  Responde { texto, modo }. Limites para ninguém abusar da IA (e da conta).
*/

const MAX_MENSAJES = 12;
const MAX_LETRAS = 600;
const POR_MINUTO = 10;

// Limite simples por IP (reinicia quando o servidor reinicia; serve para frear abuso).
const uso = new Map<string, { inicio: number; total: number }>();
function passouDoLimite(ip: string) {
  const agora = Date.now();
  const u = uso.get(ip);
  if (!u || agora - u.inicio > 60_000) {
    uso.set(ip, { inicio: agora, total: 1 });
    if (uso.size > 5000) uso.clear();
    return false;
  }
  u.total += 1;
  return u.total > POR_MINUTO;
}

function validar(corpo: unknown): Mensaje[] | null {
  const lista = (corpo as { mensajes?: unknown })?.mensajes;
  if (!Array.isArray(lista) || lista.length === 0 || lista.length > MAX_MENSAJES) return null;
  const ok = lista.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0 &&
      m.content.length <= MAX_LETRAS,
  );
  if (!ok || lista[0].role !== "user" || lista.at(-1).role !== "user") return null;
  return lista.map((m) => ({ role: m.role, content: m.content.trim() }));
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-nf-client-connection-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (passouDoLimite(ip)) {
    return Response.json({ error: "Muchas preguntas seguidas. Esperá un minuto, por favor." }, { status: 429 });
  }

  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }
  const mensajes = validar(corpo);
  if (!mensajes) return Response.json({ error: "Pedido inválido." }, { status: 400 });

  const [productos, categorias, ajustes] = await Promise.all([getProductos(), getCategorias(), getAjustes()]);
  const respuesta = await responder(mensajes, { productos, categorias, ajustes });
  return Response.json(respuesta);
}
