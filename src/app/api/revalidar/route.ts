/*
  Webhook do Sanity: quando a Yennifer publica, o Sanity chama esta rota
  e o site busca os produtos de novo na hora (sem esperar o cache de minutos).
  Configuração no README (sanity.io/manage → API → Webhooks).
*/
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(req: NextRequest) {
  const segredo = process.env.SANITY_REVALIDATE_SECRET;
  if (!segredo) return NextResponse.json({ ok: false, motivo: "SANITY_REVALIDATE_SECRET não configurado" }, { status: 500 });

  const { isValidSignature } = await parseBody(req, segredo, true);
  if (!isValidSignature) return NextResponse.json({ ok: false, motivo: "assinatura inválida" }, { status: 401 });

  revalidateTag("sanity", "max");
  return NextResponse.json({ ok: true });
}
