import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductoImagen } from "@/components/ProductoImagen";
import { AgregarBoton } from "@/components/carrito/AgregarBoton";
import { getCategorias, getProducto, getProductos, textoStock } from "@/lib/catalogo";
import { linkWhatsapp, precio, urlProducto } from "@/lib/tienda";
import { sanityConfigurado } from "@/sanity/env";

export async function generateStaticParams() {
  const productos = await getProductos();
  // Com o painel ainda vazio, o Next exige pelo menos um caminho: este vira "não encontrado".
  if (productos.length === 0) return [{ slug: "sin-productos" }];
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/productos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProducto(slug);
  if (!p) return { title: "Producto no encontrado" };
  return {
    title: p.nombre,
    description: `${p.descripcion} ${precio(p.precio)}.`,
    openGraph: p.imagenes[0] ? { images: [{ url: p.imagenes[0].url, alt: p.imagenes[0].alt }] } : undefined,
  };
}

/*
  A página em si não lê o endereço: só o pedaço dentro do <Suspense> lê.
  Assim a troca de página é instantânea (mostra o esqueleto e o produto chega logo depois).
*/
export default function ProductoPage({ params }: PageProps<"/productos/[slug]">) {
  return (
    <Suspense fallback={<Esqueleto />}>
      <ProductoDetalle params={params} />
    </Suspense>
  );
}

function Esqueleto() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14" aria-busy="true" aria-label="Cargando producto">
      <div className="mb-8 h-4 w-32 rounded bg-sand" />
      <div data-producto className="grid gap-10 md:grid-cols-2 md:gap-14">
        <div className="aspect-square rounded-2xl bg-sand" />
        <div className="grid content-start gap-4">
          <div className="h-4 w-20 rounded bg-sand" />
          <div className="h-12 w-3/4 rounded bg-sand" />
          <div className="h-7 w-28 rounded bg-sand" />
          <div className="h-20 w-full rounded bg-sand" />
          <div className="h-12 w-56 rounded-full bg-sand" />
        </div>
      </div>
    </div>
  );
}

async function ProductoDetalle({ params }: { params: PageProps<"/productos/[slug]">["params"] }) {
  const { slug } = await params;
  const [p, productos, categorias] = await Promise.all([getProducto(slug), getProductos(), getCategorias()]);
  if (!p) notFound();

  const categoria = categorias.find((c) => c.slug === p.categoria);
  const stock = textoStock(p.stock);
  const agotado = p.stock === 0;
  const relacionados = productos.filter((x) => x.categoria === p.categoria && x.slug !== p.slug).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-10 sm:py-14">
      <nav aria-label="Ruta" className="mb-8 text-sm text-mut">
        <Link href="/" className="text-mut hover:text-ink">Inicio</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/#productos" className="text-mut hover:text-ink">{categoria?.nombre ?? "Productos"}</Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 md:gap-14">
        <div className="grid gap-3">
          <ProductoImagen producto={p} sizes="(min-width: 768px) 50vw, 100vw" prioridad />
          {p.imagenes.length > 1 && (
            <p className="text-sm text-mut">{p.imagenes.length} fotos</p>
          )}
        </div>

        <div className="grid content-start gap-4">
          {categoria && <p className="text-sm tracking-wide text-acct">{categoria.nombre}</p>}
          <h1 className="text-[clamp(36px,5vw,52px)]">{p.nombre}</h1>
          <p className="text-2xl font-normal text-acct">{precio(p.precio)}</p>
          {stock && <p className={agotado ? "text-mut" : "text-ink"}>{stock}</p>}
          <p className="max-w-[56ch] text-lg text-mut">{p.descripcion}</p>
          {p.medidas && (
            <p className="text-mut">
              <span className="font-normal text-ink">Medidas:</span> {p.medidas}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-3">
            <AgregarBoton slug={p.slug} nombre={p.nombre} precio={p.precio} agotado={agotado} variante="grande" />
            <a
              href={linkWhatsapp(`Hola! Me interesa el producto "${p.nombre}" (${precio(p.precio)}).\n${urlProducto(p.slug)}`)}
              target="_blank"
              rel="noopener"
              className="inline-flex h-12 items-center rounded-full border border-ink px-7 font-normal text-ink no-underline"
            >
              {agotado ? "Consultar disponibilidad" : "Consultar por WhatsApp"}
            </a>
          </div>
          {!sanityConfigurado && <p className="text-[13px] text-mut">Producto y precio de ejemplo.</p>}
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="mt-20" aria-labelledby="relacionados">
          <h2 id="relacionados" className="mb-6 text-[clamp(28px,4vw,40px)]">También te puede gustar</h2>
          <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {relacionados.map((r) => (
              <li key={r.slug} className="relative">
                <ProductoImagen producto={r} sizes="(min-width: 768px) 25vw, 50vw" />
                <h3 className="mt-3 font-normal">
                  <Link href={`/productos/${r.slug}`} className="text-ink no-underline after:absolute after:inset-0 after:content-['']">
                    {r.nombre}
                  </Link>
                </h3>
                <p className="text-acct">{precio(r.precio)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
