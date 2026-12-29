"use client";

import { useEffect, useRef, useState } from "react";
import { linkWhatsapp, precio, urlProducto } from "@/lib/tienda";
import { useCarrito, type ItemCarrito } from "./CarritoProvider";

/** Monta a mensagem que vai pronta para o WhatsApp da loja. */
export function mensajePedido(items: ItemCarrito[], total: number, nombre: string, zona: string) {
  const lineas = items.map((i) => `• ${i.cantidad} × ${i.nombre} (${precio(i.precio * i.cantidad)})\n  ${urlProducto(i.slug)}`);
  return [
    "Hola! Quiero hacer este pedido:",
    "",
    ...lineas,
    "",
    `Total: ${precio(total)}`,
    nombre.trim() ? `Nombre: ${nombre.trim()}` : null,
    zona.trim() ? `Barrio / ciudad: ${zona.trim()}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

/** Painel lateral do carrinho (usa o <dialog> do navegador: prende o foco e fecha com Esc). */
export function CarritoPanel() {
  const { items, total, abierto, cerrar, cambiarCantidad, quitar, vaciar } = useCarrito();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [nombre, setNombre] = useState("");
  const [zona, setZona] = useState("");

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={dialogo}
      onClose={cerrar}
      onClick={(e) => e.target === dialogo.current && cerrar()}
      aria-labelledby="carrito-titulo"
      className="m-0 ml-auto h-full max-h-none w-full max-w-[420px] bg-bg p-0 text-ink backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="carrito-titulo" className="text-[28px]">Tu carrito</h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar carrito" className="grid h-11 w-11 place-items-center rounded-full border border-line text-xl">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 place-content-center gap-3 p-8 text-center">
            <p className="text-lg">Tu carrito está vacío.</p>
            <button type="button" onClick={cerrar} className="mx-auto rounded-full bg-ink px-6 py-3 font-normal text-bg">
              Ver productos
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.slug} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 py-4">
                  <p className="font-normal">{i.nombre}</p>
                  <p className="text-right text-acct">{precio(i.precio * i.cantidad)}</p>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => cambiarCantidad(i.slug, i.cantidad - 1)} aria-label={`Quitar una unidad de ${i.nombre}`} className="h-11 w-11 rounded-full border border-line text-lg">
                      −
                    </button>
                    <span aria-live="polite" className="min-w-6 text-center">{i.cantidad}</span>
                    <button type="button" onClick={() => cambiarCantidad(i.slug, i.cantidad + 1)} aria-label={`Agregar una unidad de ${i.nombre}`} className="h-11 w-11 rounded-full border border-line text-lg">
                      +
                    </button>
                  </div>
                  <button type="button" onClick={() => quitar(i.slug)} className="justify-self-end text-sm text-mut underline underline-offset-4">
                    Quitar
                  </button>
                </li>
              ))}
            </ul>

            <form
              className="grid gap-3 border-t border-line px-5 py-5"
              onSubmit={(e) => {
                e.preventDefault();
                window.open(linkWhatsapp(mensajePedido(items, total, nombre, zona)), "_blank", "noopener");
              }}
            >
              <div className="flex items-baseline justify-between">
                <span>Total</span>
                <span className="text-2xl font-normal">{precio(total)}</span>
              </div>
              <label className="grid gap-1 text-sm text-mut">
                Tu nombre (opcional)
                <input id="carrito-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" className="h-11 rounded-xl border border-line bg-bg px-3 text-base text-ink" />
              </label>
              <label className="grid gap-1 text-sm text-mut">
                Barrio o ciudad (opcional, para calcular el envío)
                <input id="carrito-zona" value={zona} onChange={(e) => setZona(e.target.value)} autoComplete="address-level2" className="h-11 rounded-xl border border-line bg-bg px-3 text-base text-ink" />
              </label>
              <button type="submit" className="mt-1 flex h-12 items-center justify-center gap-2 rounded-full bg-ink font-normal text-bg">
                Pedir por WhatsApp
              </button>
              <p className="text-[13px] text-mut">El pedido llega al WhatsApp de la tienda y ahí coordinan el pago y el envío.</p>
              <button type="button" onClick={vaciar} className="justify-self-start text-sm text-mut underline underline-offset-4">
                Vaciar carrito
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
