"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sala, type PaletaSala } from "./Sala";

gsap.registerPlugin(ScrollTrigger);

/* Ambientes de exemplo. Quando a loja tiver fotos, dá para levar isto ao painel. */
const AMBIENTES: { id: string; nombre: string; paleta: Partial<PaletaSala> }[] = [
  { id: "living", nombre: "Living sereno", paleta: {} },
  {
    id: "dormitorio",
    nombre: "Dormitorio arena",
    paleta: { pared: "#f4efe9", piso: "#d9c8b6", sofa: "#b08d6e", cojin: "#2a2a2a", alfombra: "#ffffff" },
  },
  {
    id: "verde",
    nombre: "Rincón verde",
    paleta: { pared: "#ebeee6", piso: "#d3c2ae", sofa: "#7d8f6e", cojin: "#f4efe9", alfombra: "#faf8f5", planta: "#5e7152" },
  },
];

/* Cada ambiente abre como uma cortina ao aparecer, e o desenho se move mais devagar que a página. */
export function Ambientes() {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>("[data-ambiente]").forEach((amb) => {
        gsap.fromTo(
          amb,
          { clipPath: "inset(100% 0 0 0)" },
          { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: amb, start: "top 85%" } },
        );
        gsap.fromTo(
          amb.querySelector("[data-fondo]"),
          { yPercent: -7 },
          { yPercent: 7, ease: "none", scrollTrigger: { trigger: amb, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={raiz} id="ambientes" className="scroll-mt-20 py-[72px]">
      <div className="mx-auto max-w-[1240px] px-5">
        <h2 className="mb-6 text-[clamp(34px,5vw,50px)]">Ambientes</h2>
        <div className="grid gap-[22px]">
          {AMBIENTES.map((a) => (
            <div key={a.id} data-ambiente className="relative aspect-[4/3] overflow-hidden rounded-[22px] sm:aspect-[16/8]">
              <div data-fondo className="absolute inset-x-0 -top-[10%] h-[120%]">
                <Sala id={`amb-${a.id}`} paleta={a.paleta} className="block h-full w-full" />
              </div>
              <h3 className="absolute bottom-5 left-5 rounded-full bg-bg px-[18px] py-2.5 text-[17px] font-normal text-ink">{a.nombre}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
