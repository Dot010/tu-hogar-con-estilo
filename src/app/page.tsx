import Link from "next/link";
import { CatalogoGrid } from "@/components/CatalogoGrid";
import { getCategorias, getProductos } from "@/lib/catalogo";
import { sanityConfigurado } from "@/sanity/env";

export default async function Home() {
  const [productos, categorias] = await Promise.all([getProductos(), getCategorias()]);

  return (
    <>
      <section className="bg-sand">
        <div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-20 sm:py-28">
          <h1 className="max-w-[14ch] text-[clamp(42px,6.4vw,68px)]">Piezas que hacen tu casa más tuya</h1>
          <p className="max-w-[440px] text-lg text-mut">
            Jarrones, almohadones, lámparas y plantas elegidos a mano para cada rincón.
          </p>
          <div>
            <Link
              href="/#productos"
              className="inline-block rounded-full bg-ink px-7 py-3.5 font-normal tracking-wide text-bg no-underline"
            >
              Ver productos
            </Link>
          </div>
        </div>
      </section>

      <section id="productos" className="scroll-mt-20 py-[72px]">
        <div className="mx-auto max-w-[1240px] px-5">
          <h2 className="mb-6 text-[clamp(34px,5vw,50px)]">Productos</h2>
          <CatalogoGrid productos={productos} categorias={categorias} ejemplo={!sanityConfigurado} />
        </div>
      </section>
    </>
  );
}
