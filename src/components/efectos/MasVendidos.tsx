"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProductoImagen } from "../ProductoImagen";
import { precio } from "@/lib/tienda";
import type { Producto } from "@/lib/catalogo";

gsap.registerPlugin(Draggable, InertiaPlugin, ScrollTrigger);

const PASO = 236 * 2; // largura de dois cards

/*
  Trilho "Los más vendidos": arrasta com o dedo ou o mouse e continua
  deslizando um pouco depois de soltar. Setas e teclado também funcionam.
  Mostra os produtos marcados como "Destacado" no painel.
*/
export function MasVendidos({ productos }: { productos: Producto[] }) {
  const trilho = useRef<HTMLDivElement>(null);
  const faixa = useRef<HTMLDivElement>(null);
  const arrasto = useRef<Draggable | null>(null);

  useLayoutEffect(() => {
    const rail = trilho.current;
    const track = faixa.current;
    if (!rail || !track) return;

    const ctx = gsap.context(() => {
      [arrasto.current] = Draggable.create(track, {
        type: "x",
        bounds: rail,
        inertia: true,
        edgeResistance: 0.85,
        dragClickables: true, // os cards são links; arrastar em cima deles também move
        minimumMovement: 6,
        onPress: () => (rail.style.cursor = "grabbing"),
        onRelease: () => (rail.style.cursor = "grab"),
      });
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.from(track.children, {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: rail, start: "top 85%" },
        });
      }
    });

    const aoRedimensionar = () => arrasto.current?.applyBounds(rail);
    addEventListener("resize", aoRedimensionar);
    return () => {
      removeEventListener("resize", aoRedimensionar);
      ctx.revert();
    };
  }, []);

  function moverPara(x: number) {
    const rail = trilho.current!;
    const track = faixa.current!;
    const min = Math.min(0, rail.clientWidth - track.scrollWidth);
    gsap.to(track, {
      x: gsap.utils.clamp(min, 0, x),
      duration: 0.6,
      ease: "power3.out",
      onUpdate: () => arrasto.current?.update(),
    });
  }
  const passo = (dir: 1 | -1) => moverPara((gsap.getProperty(faixa.current!, "x") as number) - dir * PASO);

  // Navegando com Tab: traz o card focado para dentro da área visível.
  function aoFocar(e: React.FocusEvent<HTMLDivElement>) {
    const rail = trilho.current!;
    rail.scrollLeft = 0;
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
    if (!card) return;
    const x = gsap.getProperty(faixa.current!, "x") as number;
    const esq = card.offsetLeft + x;
    const dir = esq + card.offsetWidth;
    if (esq < 0) moverPara(-card.offsetLeft);
    else if (dir > rail.clientWidth) moverPara(rail.clientWidth - card.offsetLeft - card.offsetWidth);
  }

  if (productos.length === 0) return null;

  return (
    <section aria-labelledby="titulo-vendidos" className="pb-20">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="flex flex-wrap items-end gap-3">
          <h2 id="titulo-vendidos" className="text-[clamp(34px,5vw,50px)]">Los más vendidos</h2>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => passo(-1)} aria-label="Anterior" className="h-[46px] w-[46px] rounded-full border border-line text-xl text-ink hover:border-acc">
              ‹
            </button>
            <button type="button" onClick={() => passo(1)} aria-label="Siguiente" className="h-[46px] w-[46px] rounded-full border border-line text-xl text-ink hover:border-acc">
              ›
            </button>
          </div>
        </div>
        <div
          ref={trilho}
          onFocus={aoFocar}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            passo(e.key === "ArrowRight" ? 1 : -1);
          }}
          className="mt-6 cursor-grab touch-pan-y overflow-hidden rounded-2xl"
        >
          <div ref={faixa} className="flex w-max gap-[18px] p-1">
            {productos.map((p) => (
              <Link
                key={p.slug}
                href={`/productos/${p.slug}`}
                data-card
                draggable={false}
                className="block w-[220px] flex-none text-ink no-underline [&_img]:pointer-events-none"
              >
                <ProductoImagen producto={p} sizes="220px" />
                <span className="mx-0.5 mt-2.5 block text-[15px] font-normal">{p.nombre}</span>
                <span className="mx-0.5 block font-normal text-acct">{precio(p.precio)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
