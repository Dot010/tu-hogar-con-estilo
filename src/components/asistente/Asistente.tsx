"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { linkWhatsapp } from "@/lib/tienda";
import type { Mensaje } from "@/lib/asistente";

const SUGERENCIAS = ["¿Hacen envíos?", "¿Cómo puedo pagar?", "¿Qué tienen para el living?", "¿Cuál es el horario?"];
const BIENVENIDA = "¡Hola! Soy el asistente de la tienda. ¿En qué te ayudo?";

/** Transforma "/productos/algo" do texto em link clicável. */
function ConLinks({ texto, alClic }: { texto: string; alClic: () => void }) {
  const partes = texto.split(/(\/productos\/[a-z0-9-]+|\/pedido\b)/g);
  return (
    <>
      {partes.map((p, i) =>
        /^\/productos\/[a-z0-9-]+$|^\/pedido$/.test(p) ? (
          <Link key={i} href={p} onClick={alClic} className="font-normal text-acct underline underline-offset-2">
            {p === "/pedido" ? "finalizar pedido" : "ver producto"}
          </Link>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/*
  Chat no canto da tela. Fica no layout, então a conversa continua
  quando a pessoa abre um produto. A resposta vem de /api/asistente.
*/
export function Asistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  // Abrir com uma animação curta e colocar o cursor no campo.
  useEffect(() => {
    if (!abierto || !panel.current) return;
    campo.current?.focus();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.fromTo(panel.current, { opacity: 0, y: 24, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out", transformOrigin: "100% 100%" });
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [abierto]);

  // Rolar para a última mensagem.
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, esperando]);

  function cerrar() {
    setAbierto(false);
    boton.current?.focus();
  }

  async function enviar(pregunta: string) {
    const limpa = pregunta.trim().slice(0, 600);
    if (!limpa || esperando) return;
    const nuevos: Mensaje[] = [...mensajes, { role: "user", content: limpa }];
    setMensajes(nuevos);
    setTexto("");
    setEsperando(true);
    try {
      const r = await fetch("/api/asistente", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mensajes: nuevos.slice(-12) }),
      });
      const json = (await r.json()) as { texto?: string; error?: string };
      setMensajes([...nuevos, { role: "assistant", content: json.texto ?? json.error ?? "No pude responder ahora." }]);
    } catch {
      setMensajes([...nuevos, { role: "assistant", content: "No pude conectarme. Probá de nuevo o escribinos por WhatsApp." }]);
    } finally {
      setEsperando(false);
    }
  }

  const ultimaPregunta = [...mensajes].reverse().find((m) => m.role === "user")?.content;
  const whatsapp = linkWhatsapp(ultimaPregunta ? `Hola! Tengo una consulta: ${ultimaPregunta}` : "Hola! Tengo una consulta.");

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={() => (abierto ? cerrar() : setAbierto(true))}
        aria-expanded={abierto}
        aria-controls="asistente"
        data-asistente
        className="fixed bottom-5 right-5 z-30 flex h-14 items-center gap-2 rounded-full bg-ink px-5 font-normal text-bg shadow-lg hover:bg-acct"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" strokeLinejoin="round" />
        </svg>
        {abierto ? "Cerrar" : "¿Te ayudo?"}
      </button>

      {abierto && (
        <div
          ref={panel}
          id="asistente"
          data-asistente
          role="dialog"
          aria-labelledby="asistente-titulo"
          className="fixed inset-x-3 bottom-[88px] z-30 flex max-h-[min(560px,calc(100dvh-110px))] flex-col overflow-hidden rounded-[22px] border border-line bg-bg shadow-2xl sm:left-auto sm:right-5 sm:w-[380px]"
        >
          <div className="flex items-center gap-3 border-b border-line bg-sand px-5 py-4">
            <div>
              <h2 id="asistente-titulo" className="font-sans text-base font-normal">Asistente de la tienda</h2>
              <p className="text-[13px] text-mut">Respuestas al instante sobre productos y envíos</p>
            </div>
            <button type="button" onClick={cerrar} aria-label="Cerrar asistente" className="ml-auto grid h-10 w-10 place-items-center rounded-full text-xl text-ink hover:bg-bg">
              ×
            </button>
          </div>

          <div ref={lista} role="log" aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
            <p className="max-w-[85%] self-start whitespace-pre-line rounded-2xl rounded-bl-md bg-card px-4 py-2.5 text-[15px]">{BIENVENIDA}</p>
            {mensajes.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] ${
                  m.role === "user" ? "self-end rounded-br-md bg-ink text-bg" : "self-start rounded-bl-md bg-card"
                }`}
              >
                {m.role === "assistant" ? <ConLinks texto={m.content} alClic={() => setAbierto(false)} /> : m.content}
              </p>
            ))}
            {esperando && (
              <p className="self-start rounded-2xl rounded-bl-md bg-card px-4 py-2.5 text-[15px] text-mut">
                Escribiendo…
              </p>
            )}
            {mensajes.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGERENCIAS.map((s) => (
                  <button key={s} type="button" onClick={() => enviar(s)} className="rounded-full border border-line px-3.5 py-2 text-sm text-ink hover:border-acc">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviar(texto);
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <label htmlFor="asistente-campo" className="sr-only">
              Tu pregunta
            </label>
            <input
              ref={campo}
              id="asistente-campo"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={600}
              autoComplete="off"
              placeholder="Escribí tu pregunta…"
              className="h-11 min-w-0 flex-1 rounded-full border border-line bg-bg px-4 text-[15px] text-ink placeholder:text-mut"
            />
            <button type="submit" disabled={esperando || !texto.trim()} className="h-11 rounded-full bg-ink px-4 font-normal text-bg disabled:opacity-40">
              Enviar
            </button>
          </form>
          <a href={whatsapp} target="_blank" rel="noopener" className="border-t border-line py-3 text-center text-sm font-normal text-acct no-underline hover:underline">
            Seguir por WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
