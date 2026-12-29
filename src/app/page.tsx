import { CatalogoGrid } from "@/components/CatalogoGrid";
import { Hero } from "@/components/efectos/Hero";
import { AntesDespues } from "@/components/efectos/AntesDespues";
import { Ambientes } from "@/components/efectos/Ambientes";
import { MasVendidos } from "@/components/efectos/MasVendidos";
import { getCategorias, getProductos } from "@/lib/catalogo";
import { sanityConfigurado } from "@/sanity/env";

export default async function Home() {
  const [productos, categorias] = await Promise.all([getProductos(), getCategorias()]);
  // "Los más vendidos": primeiro os marcados como Destacado no painel, depois os outros (até 8).
  const vendidos = [...productos.filter((p) => p.destacado), ...productos.filter((p) => !p.destacado)].slice(0, 8);

  return (
    <>
      <Hero />

      <section id="productos" className="scroll-mt-20 py-[72px]">
        <div className="mx-auto max-w-[1240px] px-5">
          <h2 className="mb-6 text-[clamp(34px,5vw,50px)]">Productos</h2>
          <CatalogoGrid productos={productos} categorias={categorias} ejemplo={!sanityConfigurado} />
        </div>
      </section>

      <AntesDespues />
      <Ambientes />
      <MasVendidos productos={vendidos} />
    </>
  );
}
