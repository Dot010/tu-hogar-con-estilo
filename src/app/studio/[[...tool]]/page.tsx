/*
  Painel da loja em /studio. Ocupa a tela toda, por cima do topo e do rodapé do site.
*/
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";
import { sanityConfigurado } from "@/sanity/env";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!sanityConfigurado) {
    return (
      <div className="mx-auto grid max-w-[720px] gap-4 px-5 py-24">
        <h1 className="text-[40px]">Panel sin configurar</h1>
        <p className="text-mut">
          Falta el Project ID del Sanity. Copie o arquivo <code>.env.example</code> para <code>.env.local</code> e preencha{" "}
          <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code>. O passo a passo está no README.
        </p>
      </div>
    );
  }
  return (
    <div className="fixed inset-0 z-[100] bg-white">
      <NextStudio config={config} />
    </div>
  );
}
