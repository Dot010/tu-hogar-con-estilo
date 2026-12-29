"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { Sala } from "./Sala";

gsap.registerPlugin(SplitText);

/*
  Entrada: o título sobe linha por linha e os móveis da sala caem no lugar.
  O título começa escondido só quando o JavaScript está ativo (classe "js"
  no <html>), para não piscar antes da animação.
*/
export function Hero() {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const titulo = el.querySelector<HTMLElement>("h1")!;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let split: SplitText | undefined;
      document.fonts.ready.then(() => {
        if (!raiz.current) return;
        split = SplitText.create(titulo, { type: "lines", mask: "lines" });
        gsap.set(titulo, { visibility: "visible" });
        gsap.from(split.lines, { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.12 });
      });
      gsap.from(el.querySelector("[data-escena]"), { scale: 0.94, opacity: 0, duration: 0.8, ease: "power2.out" });
      gsap.from(el.querySelectorAll(".sala-pop"), {
        y: -60,
        scale: 0.6,
        opacity: 0,
        transformOrigin: "50% 100%",
        duration: 0.8,
        ease: "back.out(1.8)",
        stagger: 0.13,
        delay: 0.4,
      });
      return () => split?.revert();
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(titulo, { visibility: "visible" });
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={raiz} className="bg-sand">
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid gap-6">
          <h1 className="hero-titulo max-w-[14ch] text-[clamp(42px,6.4vw,68px)]">Piezas que hacen tu casa más tuya</h1>
          <p className="max-w-[440px] text-lg text-mut">
            Jarrones, almohadones, lámparas y plantas elegidos a mano para cada rincón.
          </p>
          <div>
            <Link
              href="/#productos"
              className="inline-block rounded-full bg-ink px-7 py-3.5 font-normal tracking-wide text-bg no-underline"
            >
              Ver productos
            </Link>
          </div>
        </div>
        <div data-escena className="overflow-hidden rounded-[22px] border border-line bg-bg">
          <Sala id="hero" className="block h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
