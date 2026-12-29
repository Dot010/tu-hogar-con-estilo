"use client";

import { useRef } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useCarrito } from "./CarritoProvider";

gsap.registerPlugin(MotionPathPlugin);

type Props = {
  slug: string;
  nombre: string;
  precio: number;
  agotado?: boolean;
  /** "card" = botão pequeno com contorno; "grande" = botão principal da página do produto */
  variante?: "card" | "grande";
};

/**
 * Adiciona ao carrinho e faz a foto do produto voar até o botão do carrinho.
 * A foto é a imagem mais próxima marcada com data-producto-img.
 */
export function AgregarBoton({ slug, nombre, precio, agotado = false, variante = "card" }: Props) {
  const { agregar } = useCarrito();
  const boton = useRef<HTMLButtonElement>(null);

  function volar() {
    const origen = boton.current?.closest("[data-producto]")?.querySelector<HTMLElement>("[data-producto-img]");
    const destino = document.getElementById("carrito-boton");
    if (!origen || !destino || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const r = origen.getBoundingClientRect();
    const c = destino.getBoundingClientRect();
    const copia = origen.cloneNode(true) as HTMLElement;
    Object.assign(copia.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      margin: "0",
      zIndex: "60",
      pointerEvents: "none",
    });
    copia.setAttribute("aria-hidden", "true");
    document.body.appendChild(copia);

    const dx = c.left + c.width / 2 - (r.left + r.width / 2);
    const dy = c.top + c.height / 2 - (r.top + r.height / 2);
    gsap
      .timeline({ onComplete: () => copia.remove() })
      .to(copia, {
        duration: 0.9,
        ease: "power1.inOut",
        motionPath: { path: [{ x: 0, y: 0 }, { x: dx * 0.45, y: Math.min(dy, 0) - 140 }, { x: dx, y: dy }], curviness: 1.3 },
        scale: 0.12,
        borderRadius: "50%",
      })
      .to(copia, { opacity: 0, duration: 0.15 }, "-=0.15");
  }

  if (agotado) {
    return (
      <span className={variante === "grande" ? "inline-flex h-12 items-center rounded-full border border-line px-7 text-mut" : "text-sm text-mut"}>
        Sin stock
      </span>
    );
  }

  return (
    <button
      ref={boton}
      type="button"
      onClick={() => {
        agregar({ slug, nombre, precio });
        volar();
      }}
      className={
        variante === "grande"
          ? "relative z-10 inline-flex h-12 items-center rounded-full bg-ink px-7 font-normal text-bg"
          : "relative z-10 h-11 w-full rounded-full border border-ink px-4 text-sm font-normal text-ink hover:bg-ink hover:text-bg sm:w-auto"
      }
    >
      Agregar{variante === "grande" ? " al carrito" : ""}
      <span className="sr-only">{variante === "card" ? ` ${nombre} al carrito` : ""}</span>
    </button>
  );
}
