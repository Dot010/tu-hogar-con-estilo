"use client";

import { useEffect, useSyncExternalStore } from "react";
import gsap from "gsap";

/*
  Botão "Apagar la luz": escurece a página numa onda que sai do botão
  (ou da luminária desenhada, se clicar nela). A escolha fica salva no
  navegador; o script no <head> do layout aplica antes de a página aparecer.
*/

const CHAVE = "thce-luz";

// Lê a classe "night" do <html> e avisa o React quando ela muda.
function assinar(aviso: () => void) {
  const obs = new MutationObserver(aviso);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const estaDeNoche = () => document.documentElement.classList.contains("night");

function alternar(x: number, y: number) {
  const raiz = document.documentElement;
  const noche = !raiz.classList.contains("night");
  const aplicar = () => {
    raiz.classList.toggle("night", noche);
    try {
      localStorage.setItem(CHAVE, noche ? "apagada" : "prendida");
    } catch {}
  };

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return aplicar();

  const onda = document.createElement("div");
  Object.assign(onda.style, {
    position: "fixed",
    inset: "0",
    zIndex: "40",
    pointerEvents: "none",
    background: noche ? "#1c1b1a" : "#ffffff",
  });
  document.body.appendChild(onda);
  const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  gsap
    .timeline({ onComplete: () => onda.remove() })
    .fromTo(onda, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${raio}px at ${x}px ${y}px)`, duration: 0.7, ease: "power2.inOut" })
    .add(aplicar)
    .to(onda, { opacity: 0, duration: 0.35 });
}

export function LuzBoton() {
  const noche = useSyncExternalStore(assinar, estaDeNoche, () => false);

  useEffect(() => {
    // Clique na luminária de qualquer desenho de sala.
    const enLampara = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-luz-toggle]")) alternar(e.clientX, e.clientY);
    };
    document.addEventListener("click", enLampara);
    return () => document.removeEventListener("click", enLampara);
  }, []);

  const texto = noche ? "Prender la luz" : "Apagar la luz";

  return (
    <button
      type="button"
      aria-pressed={noche}
      aria-label={texto}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        alternar(r.left + r.width / 2, r.top + r.height / 2);
      }}
      className="flex h-11 items-center gap-2.5 rounded-full border border-line px-3 text-sm font-normal text-ink hover:border-acc"
    >
      <span aria-hidden="true" className={`relative h-5 w-9 rounded-full transition-colors ${noche ? "bg-acc" : "bg-line"}`}>
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-bg shadow transition-[left] ${noche ? "left-[18px]" : "left-0.5"}`}
        />
      </span>
      <span className="hidden md:inline">{texto}</span>
    </button>
  );
}
