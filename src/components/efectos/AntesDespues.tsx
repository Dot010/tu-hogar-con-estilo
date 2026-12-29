"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sala } from "./Sala";

gsap.registerPlugin(ScrollTrigger);

/*
  Antes e depois: a seção "gruda" na tela e, conforme a pessoa rola,
  a sala decorada entra pela direita, por cima da sala vazia. Com "reduzir movimento" ligado,
  mostra metade de cada, parado.
*/
export function AntesDespues() {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const despues = el.querySelector("[data-despues]");
    const linea = el.querySelector("[data-linea]");
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({ scrollTrigger: { trigger: el.querySelector("[data-escenario]"), start: "top top", end: "+=130%", pin: true, scrub: 1 } })
        .fromTo(despues, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", ease: "none" }, 0)
        .fromTo(linea, { left: "100%" }, { left: "0%", ease: "none" }, 0);
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(despues, { clipPath: "inset(0 0 0 50%)" });
      gsap.set(linea, { left: "50%" });
    });

    // Quando o catálogo acima muda de altura (filtro), recalcula onde a seção gruda.
    let espera: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(() => {
      clearTimeout(espera);
      espera = setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    const productos = document.getElementById("productos");
    if (productos) ro.observe(productos);

    return () => {
      ro.disconnect();
      clearTimeout(espera);
      mm.revert();
    };
  }, []);

  return (
    <section ref={raiz} id="antes-y-despues" aria-labelledby="titulo-antes" className="bg-[#2a2a2a] pt-[72px] text-[#f2eee9]">
      <div className="mx-auto max-w-[1240px] px-5">
        <h2 id="titulo-antes" className="text-[clamp(34px,5vw,50px)]">Antes y después</h2>
        <p className="mt-3 max-w-[520px] text-[#cfc8c2]">Bajá despacio y mirá cómo cambia un ambiente con pocas piezas.</p>
      </div>
      <div data-escenario className="grid h-[80vh] place-items-center p-5 sm:h-screen">
        <div className="relative aspect-[800/520] w-[min(1000px,100%)] overflow-hidden rounded-[22px]">
          <Sala id="antes" decorada={false} className="absolute inset-0 h-full w-full" />
          <div data-despues className="absolute inset-0" style={{ clipPath: "inset(0 0 0 100%)" }}>
            <Sala id="despues" className="h-full w-full" />
          </div>
          <div data-linea aria-hidden="true" className="absolute inset-y-0 left-full w-0.5 bg-[#d6b99c]" />
          <span className="absolute left-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-sm font-normal text-[#2a2a2a]">Antes</span>
          <span className="absolute right-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-sm font-normal text-[#2a2a2a]">Después</span>
        </div>
      </div>
    </section>
  );
}
