import type { Metadata } from "next";
import { Checkout } from "@/components/pedido/Checkout";
import { getAjustes } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Finalizar pedido",
  robots: { index: false },
};

export default async function PedidoPage() {
  const ajustes = await getAjustes();
  return (
    <div className="bg-sand/60">
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:py-16">
        <Checkout ajustes={ajustes} />
      </div>
    </div>
  );
}
