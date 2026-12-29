"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCarrito } from "../carrito/CarritoProvider";
import { linkWhatsapp, precio } from "@/lib/tienda";
import { buscarCep, DEPARTAMENTOS_UY, ESTADOS_BR, formatarCep, PAISES, soloDigitos, type Pais } from "@/lib/direcciones";
import {
  DATOS_INICIALES,
  lineasDireccion,
  mensajeWhatsapp,
  METODOS_PAGO,
  nuevoCodigo,
  validar,
  type DatosPedido,
  type Errores,
  type ItemPedido,
  type MetodoPago,
} from "@/lib/pedido";
import type { Ajustes } from "@/lib/tipos";

/** Liga a tela de pagamento simulado (só para mostrar o fluxo; não cobra nada). */
const DEMO = process.env.NEXT_PUBLIC_PAGO_DEMO === "1";
const ORDEM_CAMPOS: (keyof DatosPedido)[] = [
  "nombre", "telefono", "email", "cep", "departamento", "ciudad", "barrio", "calle", "numero", "codigoPostal", "estado", "pago",
];

const estiloCampo =
  "h-12 w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink placeholder:text-mut/70 aria-[invalid=true]:border-[#b4432f]";

function Campo({
  id, label, error, opcional, ayuda, className = "", children,
}: {
  id: string; label: string; error?: string; opcional?: boolean; ayuda?: string; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-normal">
        {label} {opcional && <span className="font-light text-mut">(opcional)</span>}
      </label>
      {children}
      {ayuda && !error && <p id={`${id}-ayuda`} className="text-[13px] text-mut">{ayuda}</p>}
      {error && (
        <p id={`${id}-error`} className="text-[13px] text-[#b4432f]">
          {error}
        </p>
      )}
    </div>
  );
}

function Seccion({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`sec-${n}`} className="rounded-[22px] border border-line bg-bg p-5 sm:p-7">
      <h2 id={`sec-${n}`} className="mb-5 flex items-center gap-3 font-sans text-lg font-normal">
        <span aria-hidden="true" className="grid h-7 w-7 flex-none place-items-center rounded-full bg-ink font-sans text-[13px] font-normal text-bg">{n}</span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Opcion({
  name, value, actual, onChange, titulo, detalle, disabled,
}: {
  name: string; value: string; actual: string; onChange: (v: string) => void; titulo: string; detalle: string; disabled?: boolean;
}) {
  const marcado = actual === value;
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${
        marcado ? "border-ink bg-card" : "border-line hover:border-acc"
      } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
    >
      <input type="radio" name={name} value={value} checked={marcado} disabled={disabled} onChange={() => onChange(value)} className="mt-1 h-4 w-4 accent-[#2a2a2a]" />
      <span className="grid gap-0.5">
        <span className="font-normal">{titulo}</span>
        <span className="text-sm text-mut">{detalle}</span>
      </span>
    </label>
  );
}

function Resumen({ items, subtotal, envio }: { items: ItemPedido[]; subtotal: number; envio: boolean }) {
  return (
    <div className="grid gap-4">
      <ul className="grid gap-3">
        {items.map((i) => (
          <li key={i.slug} className="flex justify-between gap-4 text-[15px]">
            <span>
              <span className="text-mut">{i.cantidad} ×</span> {i.nombre}
            </span>
            <span className="whitespace-nowrap">{precio(i.precio * i.cantidad)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid gap-2 border-t border-line pt-4 text-[15px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{precio(subtotal)}</dd></div>
        <div className="flex justify-between text-mut"><dt>Envío</dt><dd>{envio ? "A coordinar" : "Sin costo (retiro)"}</dd></div>
        <div className="mt-1 flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-normal">Total</dt>
          <dd className="text-2xl font-normal">{precio(subtotal)}{envio && <span className="text-sm text-mut"> + envío</span>}</dd>
        </div>
      </dl>
    </div>
  );
}

type Listo = { codigo: string; mensaje: string; items: ItemPedido[]; datos: DatosPedido; simulado: boolean };

export function Checkout({ ajustes }: { ajustes: Ajustes }) {
  const { items, total, listo, vaciar } = useCarrito();
  const [d, setD] = useState<DatosPedido>({ ...DATOS_INICIALES, pais: ajustes.paisesEnvio[0] ?? "UY" });
  const [errores, setErrores] = useState<Errores>({});
  const [cep, setCep] = useState<"" | "buscando" | "ok" | "no-existe" | "error">("");
  const [simulando, setSimulando] = useState<"" | "procesando" | "aprobado">("");
  const [hecho, setHecho] = useState<Listo | null>(null);
  const cepPedido = useRef<AbortController | null>(null);

  // Nesta página o chat sai do caminho, para não cobrir o formulário (ver globals.css).
  useEffect(() => {
    document.documentElement.classList.add("sin-asistente");
    return () => document.documentElement.classList.remove("sin-asistente");
  }, []);

  const metodos = (Object.keys(METODOS_PAGO) as MetodoPago[]).filter((m) => ajustes.metodosPago.includes(m));
  const set = <K extends keyof DatosPedido>(k: K, v: DatosPedido[K]) => {
    setD((a) => ({ ...a, [k]: v }));
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }));
  };

  // Efectivo só com retiro: se trocar para envio, desmarca.
  function mudarEntrega(v: "envio" | "retiro") {
    setD((a) => ({ ...a, entrega: v, pago: v === "envio" && a.pago === "efectivo" ? "" : a.pago }));
  }

  // Brasil: ao completar o CEP, preenche rua, bairro, cidade e estado.
  async function aoMudarCep(valor: string) {
    const f = formatarCep(valor);
    set("cep", f);
    cepPedido.current?.abort();
    if (soloDigitos(f).length !== 8) return setCep("");
    const ctrl = new AbortController();
    cepPedido.current = ctrl;
    setCep("buscando");
    try {
      const r = await buscarCep(f, ctrl.signal);
      if (!r) return setCep("no-existe");
      setD((a) => ({
        ...a,
        calle: r.calle || a.calle,
        barrio: r.barrio || a.barrio,
        ciudad: r.ciudad || a.ciudad,
        estado: r.estado || a.estado,
      }));
      setErrores((e) => ({ ...e, calle: undefined, barrio: undefined, ciudad: undefined, estado: undefined }));
      setCep("ok");
      document.getElementById("numero")?.focus();
    } catch (err) {
      if ((err as Error).name !== "AbortError") setCep("error");
    }
  }

  function a11y(id: keyof DatosPedido, ayuda?: boolean) {
    const erro = errores[id];
    return {
      id,
      "aria-invalid": erro ? true : undefined,
      "aria-describedby": erro ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined,
    } as const;
  }

  function concluir(simulado: boolean) {
    const codigo = nuevoCodigo();
    const lista = items.map((i) => ({ ...i }));
    const mensaje = mensajeWhatsapp(codigo, lista, d, { pagoSimulado: simulado });
    setHecho({ codigo, mensaje, items: lista, datos: d, simulado });
    vaciar();
    window.scrollTo({ top: 0 });
    return mensaje;
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const errs = validar(d, metodos);
    setErrores(errs);
    const primeiro = ORDEM_CAMPOS.find((k) => errs[k]);
    if (primeiro) {
      const el = document.getElementById(primeiro) ?? document.querySelector<HTMLElement>(`[name="${primeiro}"]`);
      el?.focus();
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (DEMO && d.pago === "mercadopago") {
      setSimulando("procesando");
      setTimeout(() => setSimulando("aprobado"), 1600);
      setTimeout(() => {
        setSimulando("");
        concluir(true);
      }, 3000);
      return;
    }
    // Abre o WhatsApp no mesmo clique (o navegador bloqueia se for depois).
    const mensaje = concluir(false);
    window.open(linkWhatsapp(mensaje), "_blank", "noopener");
  }

  if (!listo) return <div className="h-[60vh]" aria-busy="true" />;

  if (hecho) {
    const envio = hecho.datos.entrega === "envio";
    return (
      <div className="mx-auto grid max-w-[640px] gap-6 py-6 text-center">
        <div aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sand text-3xl text-acct">✓</div>
        <div className="grid gap-2">
          <h1 className="text-[clamp(34px,5vw,46px)]">¡Gracias, {hecho.datos.nombre.trim().split(" ")[0]}!</h1>
          <p className="text-mut">
            Tu pedido es el <strong className="font-normal text-ink">{hecho.codigo}</strong>.{" "}
            {hecho.simulado
              ? "El pago fue una simulación: no se cobró nada."
              : "Abrimos WhatsApp con el pedido listo para enviar."}
          </p>
        </div>
        <a
          href={linkWhatsapp(hecho.mensaje)}
          target="_blank"
          rel="noopener"
          className="mx-auto inline-flex h-12 items-center rounded-full bg-ink px-8 font-normal text-bg no-underline"
        >
          {hecho.simulado ? "Enviar pedido por WhatsApp" : "Abrir WhatsApp de nuevo"}
        </a>
        <div className="grid gap-4 rounded-[22px] border border-line p-6 text-left">
          <Resumen items={hecho.items} subtotal={hecho.items.reduce((s, i) => s + i.precio * i.cantidad, 0)} envio={envio} />
          <div className="grid gap-1 border-t border-line pt-4 text-[15px]">
            <p><span className="text-mut">Entrega:</span> {envio ? "Envío a domicilio" : "Retiro"}</p>
            {envio && lineasDireccion(hecho.datos).map((l) => <p key={l} className="text-mut">{l}</p>)}
            <p><span className="text-mut">Pago:</span> {hecho.datos.pago && METODOS_PAGO[hecho.datos.pago].nombre}</p>
          </div>
        </div>
        <Link href="/#productos" className="text-acct underline underline-offset-4">Seguir comprando</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="grid place-items-center gap-4 py-20 text-center">
        <h1 className="text-[clamp(34px,5vw,46px)]">Tu carrito está vacío</h1>
        <Link href="/#productos" className="rounded-full bg-ink px-7 py-3.5 font-normal text-bg no-underline">Ver productos</Link>
      </div>
    );
  }

  const envio = d.entrega === "envio";
  const brasil = d.pais === "BR";
  const textoBoton = DEMO && d.pago === "mercadopago" ? `Pagar ${precio(total)} (simulación)` : "Enviar pedido por WhatsApp";

  return (
    <>
      <h1 className="mb-2 text-[clamp(34px,5vw,50px)]">Finalizar pedido</h1>
      <p className="mb-8 text-mut">Completá tus datos y te confirmamos el pedido por WhatsApp.</p>
      {DEMO && (
        <p role="note" className="mb-6 rounded-2xl border border-acc bg-sand px-5 py-3 text-[15px]">
          <strong className="font-normal">Modo demostración:</strong> el pago con Mercado Pago es simulado y no se cobra nada.
        </p>
      )}

      <form onSubmit={enviar} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Celular: resumo recolhível em cima */}
        <details className="rounded-[22px] border border-line p-5 lg:hidden">
          <summary className="flex cursor-pointer justify-between font-normal">
            <span>Ver resumen ({items.reduce((s, i) => s + i.cantidad, 0)})</span>
            <span>{precio(total)}</span>
          </summary>
          <div className="mt-4"><Resumen items={items} subtotal={total} envio={envio} /></div>
        </details>

        <div className="grid gap-6">
          <Seccion n={1} titulo="Tus datos">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="nombre" label="Nombre y apellido" error={errores.nombre} className="sm:col-span-2">
                <input {...a11y("nombre")} value={d.nombre} onChange={(e) => set("nombre", e.target.value)} autoComplete="name" className={estiloCampo} />
              </Campo>
              <Campo id="telefono" label="Teléfono / WhatsApp" error={errores.telefono}>
                <div className="flex gap-2">
                  <label htmlFor="telPais" className="sr-only">Código de país</label>
                  <select id="telPais" value={d.telPais} onChange={(e) => set("telPais", e.target.value as Pais)} className={`${estiloCampo} w-[112px]! flex-none`}>
                    {(Object.keys(PAISES) as Pais[]).map((p) => (
                      <option key={p} value={p}>{p} +{PAISES[p].prefijo}</option>
                    ))}
                  </select>
                  <input {...a11y("telefono")} value={d.telefono} onChange={(e) => set("telefono", e.target.value)} type="tel" inputMode="tel" autoComplete="tel-national" placeholder={d.telPais === "UY" ? "091 234 567" : "55 99123-4567"} className={estiloCampo} />
                </div>
              </Campo>
              <Campo id="email" label="Email" opcional error={errores.email}>
                <input {...a11y("email")} value={d.email} onChange={(e) => set("email", e.target.value)} type="email" autoComplete="email" className={estiloCampo} />
              </Campo>
            </div>
          </Seccion>

          <Seccion n={2} titulo="Entrega">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Forma de entrega</legend>
              <Opcion name="entrega" value="envio" actual={d.entrega} onChange={(v) => mudarEntrega(v as "envio")} titulo="Envío a domicilio" detalle="El costo se coordina por WhatsApp." />
              <Opcion name="entrega" value="retiro" actual={d.entrega} onChange={(v) => mudarEntrega(v as "retiro")} titulo="Retiro" detalle={ajustes.retiro || "Coordinamos el lugar y horario por WhatsApp."} />
            </fieldset>

            {envio && (
              <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-6">
                {ajustes.paisesEnvio.length > 1 && (
                  <fieldset className="sm:col-span-6">
                    <legend className="mb-2 text-sm font-normal">País</legend>
                    <div className="inline-flex rounded-full border border-line p-1">
                      {ajustes.paisesEnvio.map((p) => (
                        <button
                          key={p}
                          type="button"
                          aria-pressed={d.pais === p}
                          onClick={() => {
                            set("pais", p);
                            setErrores({});
                            setCep("");
                          }}
                          className={`h-10 rounded-full px-5 text-[15px] ${d.pais === p ? "bg-ink text-bg" : "text-ink"}`}
                        >
                          {PAISES[p].nombre}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}

                {brasil ? (
                  <>
                    <Campo id="cep" label="CEP" error={errores.cep} className="sm:col-span-2"
                      ayuda={cep === "buscando" ? "Buscando endereço…" : cep === "ok" ? "Endereço encontrado ✓" : cep === "no-existe" ? "CEP não encontrado. Preencha à mão." : cep === "error" ? "Não deu para buscar. Preencha à mão." : "Preenchemos a rua, o bairro e a cidade."}
                    >
                      <input {...a11y("cep", true)} value={d.cep} onChange={(e) => aoMudarCep(e.target.value)} inputMode="numeric" autoComplete="postal-code" placeholder="97573-000" className={estiloCampo} />
                    </Campo>
                    <div className="hidden sm:col-span-4 sm:block" />
                    <Campo id="calle" label="Rua" error={errores.calle} className="sm:col-span-4">
                      <input {...a11y("calle")} value={d.calle} onChange={(e) => set("calle", e.target.value)} autoComplete="address-line1" className={estiloCampo} />
                    </Campo>
                    <Campo id="numero" label="Número" error={errores.numero} className="sm:col-span-2">
                      <input {...a11y("numero")} value={d.numero} onChange={(e) => set("numero", e.target.value)} placeholder="123 ou S/N" className={estiloCampo} />
                    </Campo>
                    <Campo id="complemento" label="Complemento" opcional className="sm:col-span-3">
                      <input id="complemento" value={d.complemento} onChange={(e) => set("complemento", e.target.value)} autoComplete="address-line2" placeholder="Apto, bloco, casa" className={estiloCampo} />
                    </Campo>
                    <Campo id="barrio" label="Bairro" error={errores.barrio} className="sm:col-span-3">
                      <input {...a11y("barrio")} value={d.barrio} onChange={(e) => set("barrio", e.target.value)} autoComplete="address-level3" className={estiloCampo} />
                    </Campo>
                    <Campo id="ciudad" label="Cidade" error={errores.ciudad} className="sm:col-span-4">
                      <input {...a11y("ciudad")} value={d.ciudad} onChange={(e) => set("ciudad", e.target.value)} autoComplete="address-level2" className={estiloCampo} />
                    </Campo>
                    <Campo id="estado" label="Estado" error={errores.estado} className="sm:col-span-2">
                      <select {...a11y("estado")} value={d.estado} onChange={(e) => set("estado", e.target.value)} autoComplete="address-level1" className={estiloCampo}>
                        <option value="">Escolha</option>
                        {ESTADOS_BR.map(([s, n]) => <option key={s} value={s}>{s} · {n}</option>)}
                      </select>
                    </Campo>
                  </>
                ) : (
                  <>
                    <Campo id="departamento" label="Departamento" error={errores.departamento} className="sm:col-span-3">
                      <select {...a11y("departamento")} value={d.departamento} onChange={(e) => set("departamento", e.target.value)} autoComplete="address-level1" className={estiloCampo}>
                        <option value="">Elegí</option>
                        {DEPARTAMENTOS_UY.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </Campo>
                    <Campo id="ciudad" label="Ciudad o localidad" error={errores.ciudad} className="sm:col-span-3">
                      <input {...a11y("ciudad")} value={d.ciudad} onChange={(e) => set("ciudad", e.target.value)} autoComplete="address-level2" className={estiloCampo} />
                    </Campo>
                    <Campo id="calle" label="Calle" error={errores.calle} className="sm:col-span-4">
                      <input {...a11y("calle")} value={d.calle} onChange={(e) => set("calle", e.target.value)} autoComplete="address-line1" className={estiloCampo} />
                    </Campo>
                    <Campo id="numero" label="Número" error={errores.numero} className="sm:col-span-2">
                      <input {...a11y("numero")} value={d.numero} onChange={(e) => set("numero", e.target.value)} placeholder="1234 o S/N" className={estiloCampo} />
                    </Campo>
                    <Campo id="complemento" label="Apto / casa" opcional className="sm:col-span-2">
                      <input id="complemento" value={d.complemento} onChange={(e) => set("complemento", e.target.value)} autoComplete="address-line2" className={estiloCampo} />
                    </Campo>
                    <Campo id="barrio" label="Barrio" opcional className="sm:col-span-2">
                      <input id="barrio" value={d.barrio} onChange={(e) => set("barrio", e.target.value)} autoComplete="address-level3" className={estiloCampo} />
                    </Campo>
                    <Campo id="codigoPostal" label="Código postal" opcional error={errores.codigoPostal} className="sm:col-span-2">
                      <input {...a11y("codigoPostal")} value={d.codigoPostal} onChange={(e) => set("codigoPostal", soloDigitos(e.target.value).slice(0, 5))} inputMode="numeric" autoComplete="postal-code" placeholder="40000" className={estiloCampo} />
                    </Campo>
                  </>
                )}
                <Campo id="referencias" label={brasil ? "Ponto de referência" : "Referencias"} opcional className="sm:col-span-6">
                  <input id="referencias" value={d.referencias} onChange={(e) => set("referencias", e.target.value)} placeholder={brasil ? "Ex.: portão preto, perto da praça" : "Ej.: portón negro, frente a la plaza"} className={estiloCampo} />
                </Campo>
              </div>
            )}
          </Seccion>

          <Seccion n={3} titulo="Pago">
            <fieldset aria-describedby={errores.pago ? "pago-error" : undefined} className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Forma de pago</legend>
              {metodos.map((m) => (
                <Opcion
                  key={m}
                  name="pago"
                  value={m}
                  actual={d.pago}
                  onChange={(v) => set("pago", v as MetodoPago)}
                  titulo={METODOS_PAGO[m].nombre}
                  detalle={m === "efectivo" && envio ? "Solo para retiro." : DEMO && m === "mercadopago" ? "Pagás ahora (simulación, no se cobra)." : METODOS_PAGO[m].detalle}
                  disabled={m === "efectivo" && envio}
                />
              ))}
            </fieldset>
            {errores.pago && <p id="pago-error" className="mt-2 text-[13px] text-[#b4432f]">{errores.pago}</p>}
            <Campo id="notas" label="Notas para la tienda" opcional className="mt-6">
              <textarea id="notas" value={d.notas} onChange={(e) => set("notas", e.target.value)} rows={3} maxLength={400} placeholder="Ej.: es para regalo" className={`${estiloCampo} h-auto py-3`} />
            </Campo>
          </Seccion>
        </div>

        <aside className="grid gap-5 rounded-[22px] border border-line bg-card p-6 lg:sticky lg:top-24">
          <h2 className="hidden font-sans text-lg font-normal lg:block">Resumen</h2>
          <div className="hidden lg:block"><Resumen items={items} subtotal={total} envio={envio} /></div>
          <button type="submit" className="h-[52px] rounded-full bg-ink font-normal text-bg hover:bg-acct">{textoBoton}</button>
          <p className="text-[13px] text-mut">
            Al enviar, el pedido llega al WhatsApp de la tienda con todos tus datos. Ahí confirmamos stock, envío y pago.
          </p>
        </aside>
      </form>

      {simulando && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="sim-titulo" className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-5">
          <div className="grid w-full max-w-[380px] gap-4 rounded-[22px] bg-bg p-8 text-center">
            {simulando === "procesando" ? (
              <>
                <div aria-hidden="true" className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-line border-t-acc" />
                <p id="sim-titulo" className="text-lg font-normal">Procesando el pago…</p>
              </>
            ) : (
              <>
                <div aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#e3efe3] text-2xl text-[#3d7a3d]">✓</div>
                <p id="sim-titulo" className="text-lg font-normal">Pago aprobado</p>
              </>
            )}
            <p className="text-sm text-mut">Simulación: no se cobra nada.</p>
          </div>
        </div>
      )}
    </>
  );
}
