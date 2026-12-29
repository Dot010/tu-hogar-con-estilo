/*
  Preenche o Sanity com as categorias e os produtos de exemplo, para o painel
  não começar vazio. Rode uma vez só:  npm run sembrar

  Precisa no .env.local:
    NEXT_PUBLIC_SANITY_PROJECT_ID=...
    SANITY_WRITE_TOKEN=...   (token "Editor", criado em sanity.io/manage → API → Tokens)
  O token é secreto: fica só no .env.local, nunca no GitHub nem em mensagens.
*/
import { createClient } from "@sanity/client";
import { CATEGORIAS, PRODUCTOS } from "../src/lib/ejemplos.ts";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !token) {
  console.error("Falta NEXT_PUBLIC_SANITY_PROJECT_ID ou SANITY_WRITE_TOKEN no .env.local.");
  process.exit(1);
}

const client = createClient({ projectId, dataset, token, apiVersion: "2026-12-01", useCdn: false });

const tx = client.transaction();

CATEGORIAS.forEach((c, i) => {
  tx.createIfNotExists({
    _id: `categoria-${c.slug}`,
    _type: "categoria",
    nombre: c.nombre,
    slug: { _type: "slug", current: c.slug },
    orden: (i + 1) * 10,
  });
});

for (const p of PRODUCTOS) {
  tx.createIfNotExists({
    _id: `producto-${p.slug}`,
    _type: "producto",
    nombre: p.nombre,
    slug: { _type: "slug", current: p.slug },
    categoria: { _type: "reference", _ref: `categoria-${p.categoria}` },
    precio: p.precio,
    descripcion: p.descripcion,
    medidas: p.medidas,
    controlarStock: p.stock !== null,
    stock: p.stock ?? 0,
    destacado: p.destacado,
    ilustracion: p.ilustracion,
  });
}

tx.createIfNotExists({
  _id: "ajustes",
  _type: "ajustes",
  envios: "Envíos a todo Uruguay. (Ejemplo: cambiar en el panel)",
  pagos: "Transferencia bancaria o Mercado Pago. (Ejemplo: cambiar en el panel)",
  retiro: "Se puede retirar coordinando por WhatsApp. (Ejemplo: cambiar en el panel)",
  horario: "Lunes a sábado de 10 a 19 h. (Ejemplo: cambiar en el panel)",
});

const r = await tx.commit();
console.log(`Listo: ${r.results.length} documentos (los que ya existían no se tocaron).`);
