"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

export type ItemCarrito = {
  slug: string;
  nombre: string;
  precio: number;
  cantidad: number;
};

type Carrito = {
  items: ItemCarrito[];
  total: number;
  unidades: number;
  abierto: boolean;
  /** true depois de ler o carrinho salvo (evita mostrar "vacío" por um instante) */
  listo: boolean;
  agregar: (item: Omit<ItemCarrito, "cantidad">) => void;
  cambiarCantidad: (slug: string, cantidad: number) => void;
  quitar: (slug: string) => void;
  vaciar: () => void;
  abrir: () => void;
  cerrar: () => void;
};

const CarritoContext = createContext<Carrito | null>(null);
const CLAVE = "thce-carrito-v1";

/** Guarda o carrinho no navegador da cliente (localStorage), para não perder se ela recarregar a página. */
export function CarritoProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [listo, setListo] = useState(false);
  const cargado = useRef(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) {
        const lista = JSON.parse(guardado);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- só lê o que já estava salvo, uma vez
        if (Array.isArray(lista)) setItems(lista.filter((i) => i && typeof i.slug === "string" && i.cantidad > 0));
      }
    } catch {
      // Sem localStorage (modo anônimo, por exemplo): o carrinho funciona, só não fica salvo.
    }
    cargado.current = true;
    setListo(true);
  }, []);

  useEffect(() => {
    if (!cargado.current) return;
    try {
      localStorage.setItem(CLAVE, JSON.stringify(items));
    } catch {}
  }, [items]);

  const agregar = useCallback((item: Omit<ItemCarrito, "cantidad">) => {
    setItems((actual) => {
      const existe = actual.find((i) => i.slug === item.slug);
      if (existe) return actual.map((i) => (i.slug === item.slug ? { ...i, cantidad: i.cantidad + 1 } : i));
      return [...actual, { ...item, cantidad: 1 }];
    });
  }, []);

  const cambiarCantidad = useCallback((slug: string, cantidad: number) => {
    setItems((actual) =>
      cantidad <= 0 ? actual.filter((i) => i.slug !== slug) : actual.map((i) => (i.slug === slug ? { ...i, cantidad } : i)),
    );
  }, []);

  const quitar = useCallback((slug: string) => setItems((actual) => actual.filter((i) => i.slug !== slug)), []);
  const vaciar = useCallback(() => setItems([]), []);
  const abrir = useCallback(() => setAbierto(true), []);
  const cerrar = useCallback(() => setAbierto(false), []);

  const valor = useMemo<Carrito>(() => {
    const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const unidades = items.reduce((s, i) => s + i.cantidad, 0);
    return { items, total, unidades, abierto, listo, agregar, cambiarCantidad, quitar, vaciar, abrir, cerrar };
  }, [items, abierto, listo, agregar, cambiarCantidad, quitar, vaciar, abrir, cerrar]);

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>;
}

export function useCarrito() {
  const c = useContext(CarritoContext);
  if (!c) throw new Error("useCarrito precisa estar dentro do <CarritoProvider>");
  return c;
}
