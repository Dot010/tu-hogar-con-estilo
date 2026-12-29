"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import type { Categoria, Producto } from "@/lib/catalogo";
import { precio } from "@/lib/tienda";
import { ProductoImagen } from "./ProductoImagen";
import { AgregarBoton } from "./carrito/AgregarBoton";

gsap.registerPlugin(Flip);

type Props = {
  productos: Producto[];
  categorias: Categoria[];
  /** true enquanto o site usa os produtos de exemplo (Sanity sem configurar) */
  ejemplo?: boolean;
};

/**
 * Grade de produtos com filtro por categoria e troca de tamanho.
 * O GSAP Flip anima a troca: os cards deslizam para o lugar novo em vez de pular.
 */
export function CatalogoGrid({ productos, categorias, ejemplo = false }: Props) {
  const [filtro, setFiltro] = useState("todos");
  const [grande, setGrande] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const estado = useRef<Flip.FlipState | null>(null);
  const altura = useRef(0);

  // Guarda onde cada card está ANTES da mudança; o useLayoutEffect anima até o lugar novo.
  function mudar(fn: () => void) {
    if (grid.current) {
      estado.current = Flip.getState(grid.current.children);
      altura.current = grid.current.offsetHeight;
    }
    fn();
  }

  useLayoutEffect(() => {
    const antes = estado.current;
    if (!antes) return;
    estado.current = null;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A grade muda de altura suavemente, para o rodapé não "pular" durante a animação.
    if (grid.current && !reduzir) {
      gsap.fromTo(grid.current, { height: altura.current }, { height: grid.current.offsetHeight, duration: 0.6, ease: "power2.inOut", clearProps: "height" });
    }
    Flip.from(antes, {
      duration: reduzir ? 0 : 0.6,
      ease: "power2.inOut",
      absolute: true,
      scale: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.3 }),
    });
  }, [filtro, grande]);

  const botones = [{ slug: "todos", nombre: "Todos" }, ...categorias];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
          {botones.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={filtro === c.slug}
              onClick={() => mudar(() => setFiltro(c.slug))}
              className="h-11 rounded-full border border-line px-[18px] font-normal text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
            >
              {c.nombre}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Tamaño de la grilla" className="ml-auto flex gap-1.5">
          {[
            { valor: false, texto: "Pequeña" },
            { valor: true, texto: "Grande" },
          ].map((b) => (
            <button
              key={b.texto}
              type="button"
              aria-pressed={grande === b.valor}
              onClick={() => mudar(() => setGrande(b.valor))}
              className="h-11 rounded-full border border-line px-[18px] font-normal text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg"
            >
              {b.texto}
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={grid}
        className={`grid gap-5 ${grande ? "grid-cols-1 md:grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}
      >
        {productos.map((p) => {
          const visible = filtro === "todos" || p.categoria === filtro;
          return (
            <li key={p.slug} data-flip-id={p.slug} data-producto className={`relative ${visible ? "" : "hidden"}`}>
              <ProductoImagen producto={p} sizes={grande ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"} />
              <h3 className="mt-3 text-base font-normal">
                {/* O link cobre o card inteiro (::after), mas só o nome é lido pelo leitor de tela */}
                <Link href={`/productos/${p.slug}`} className="text-ink no-underline after:absolute after:inset-0 after:content-['']">
                  {p.nombre}
                </Link>
              </h3>
              <p className="text-acct">{precio(p.precio)}</p>
              <div className="mt-2">
                <AgregarBoton slug={p.slug} nombre={p.nombre} precio={p.precio} agotado={p.stock === 0} />
              </div>
            </li>
          );
        })}
      </ul>
      {productos.length === 0 && <p className="text-lg text-mut">Muy pronto vas a ver los productos acá.</p>}
      {ejemplo && <p className="mt-5 text-[13px] text-mut">Productos y precios de ejemplo.</p>}
    </div>
  );
}
