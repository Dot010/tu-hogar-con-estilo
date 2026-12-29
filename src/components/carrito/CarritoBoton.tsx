"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useCarrito } from "./CarritoProvider";

/** Botão do carrinho no topo. O contador "pula" quando um produto chega. */
export function CarritoBoton() {
  const { unidades, abrir } = useCarrito();
  const contador = useRef<HTMLSpanElement>(null);
  const anterior = useRef(unidades);

  useEffect(() => {
    if (unidades > anterior.current && contador.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(contador.current, { scale: 1.8 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    }
    anterior.current = unidades;
  }, [unidades]);

  return (
    <button
      type="button"
      id="carrito-boton"
      onClick={abrir}
      aria-label={`Carrito, ${unidades} ${unidades === 1 ? "producto" : "productos"}`}
      className="relative grid h-[46px] w-[46px] place-items-center rounded-full border border-line bg-bg text-ink"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M6 7h12l-1 13H7L6 7z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      <span
        ref={contador}
        aria-hidden="true"
        className={`absolute -right-1 -top-1 min-w-5 rounded-full bg-ink px-1.5 text-center text-xs font-medium leading-5 text-bg ${unidades === 0 ? "hidden" : ""}`}
      >
        {unidades}
      </span>
    </button>
  );
}
