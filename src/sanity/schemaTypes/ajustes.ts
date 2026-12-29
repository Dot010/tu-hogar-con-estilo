import { defineField, defineType } from "sanity";

/** Documento único com as informações da loja (também usadas pelo assistente na parte 6). */
export const ajustes = defineType({
  name: "ajustes",
  title: "Ajustes de la tienda",
  type: "document",
  fields: [
    defineField({
      name: "envios",
      title: "Envíos",
      description: "Ej.: Envíos a todo Uruguay por DAC. En Montevideo, $U 200 o gratis desde $U 3.000.",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "pagos",
      title: "Formas de pago",
      description: "Ej.: Transferencia, Mercado Pago o efectivo al retirar.",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "retiro",
      title: "Retiro en persona",
      description: "Ej.: Se puede retirar en Pocitos coordinando por WhatsApp.",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "horario",
      title: "Horario de atención",
      description: "Ej.: Lunes a sábado de 10 a 19 h.",
      type: "string",
    }),
    defineField({
      name: "metodosPago",
      title: "Formas de pago en la web",
      description: "Las que aparecen al finalizar el pedido. El efectivo solo se ofrece para retiro.",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Transferencia bancaria", value: "transferencia" },
          { title: "Mercado Pago", value: "mercadopago" },
          { title: "Pix", value: "pix" },
          { title: "Efectivo al retirar", value: "efectivo" },
        ],
        layout: "grid",
      },
      initialValue: ["transferencia", "mercadopago", "efectivo"],
    }),
    defineField({
      name: "paisesEnvio",
      title: "Países con envío",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Uruguay", value: "UY" },
          { title: "Brasil", value: "BR" },
        ],
        layout: "grid",
      },
      initialValue: ["UY"],
    }),
  ],
  preview: { prepare: () => ({ title: "Ajustes de la tienda" }) },
});
