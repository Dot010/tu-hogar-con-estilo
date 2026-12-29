import Image from "next/image";
import type { Producto } from "@/lib/catalogo";
import { Ilustracion } from "./Ilustracion";

type Props = {
  producto: Producto;
  /** Tamanho que a imagem ocupa na tela, para o navegador baixar a versão certa. */
  sizes: string;
  prioridad?: boolean;
  className?: string;
};

/** Foto do produto ou, se ainda não tiver foto, o desenho de exemplo. */
export function ProductoImagen({ producto, sizes, prioridad = false, className = "" }: Props) {
  const foto = producto.imagenes[0];
  const fondo = producto.ilustracion?.fondo ?? "var(--sand)";
  return (
    <div data-producto-img className={`relative grid aspect-square place-items-center overflow-hidden rounded-2xl ${className}`} style={{ background: fondo }}>
      {foto ? (
        <Image src={foto.url} alt={foto.alt} fill sizes={sizes} priority={prioridad} className="object-cover" />
      ) : producto.ilustracion ? (
        <Ilustracion tipo={producto.ilustracion.tipo} color={producto.ilustracion.color} />
      ) : null}
    </div>
  );
}
