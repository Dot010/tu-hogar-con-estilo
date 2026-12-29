import { defineArrayMember, defineField, defineType } from "sanity";

export const producto = defineType({
  name: "producto",
  title: "Producto",
  type: "document",
  fields: [
    defineField({
      name: "nombre",
      title: "Nombre",
      type: "string",
      validation: (r) => r.required().max(60),
    }),
    defineField({
      name: "slug",
      title: "Dirección en el sitio (se completa sola)",
      description: "Tocá «Generate» después de escribir el nombre.",
      type: "slug",
      options: { source: "nombre", maxLength: 60 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "categoria",
      title: "Categoría",
      type: "reference",
      to: [{ type: "categoria" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "precio",
      title: "Precio (pesos uruguayos)",
      type: "number",
      validation: (r) => r.required().min(0).integer(),
    }),
    defineField({
      name: "imagenes",
      title: "Fotos",
      description: "La primera foto es la que aparece en el catálogo.",
      type: "array",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Descripción de la foto",
              description: "Para quien usa lector de pantalla. Ej.: Jarrón de cerámica beige con ramas secas.",
              type: "string",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "descripcion",
      title: "Descripción",
      type: "text",
      rows: 4,
      validation: (r) => r.max(600),
    }),
    defineField({
      name: "medidas",
      title: "Medidas (opcional)",
      description: "Ej.: 45 × 45 cm",
      type: "string",
    }),
    defineField({
      name: "controlarStock",
      title: "Controlar stock",
      description: "Activalo para mostrar «Quedan 2 unidades» o «Sin stock».",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "stock",
      title: "Unidades disponibles",
      type: "number",
      initialValue: 1,
      hidden: ({ parent }) => !parent?.controlarStock,
      validation: (r) => r.min(0).integer(),
    }),
    defineField({
      name: "destacado",
      title: "Destacado",
      description: "Aparece en «Los más vendidos».",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "ilustracion",
      title: "Dibujo de ejemplo",
      description: "Solo para los productos de ejemplo. Cuando hay foto, no se usa.",
      type: "object",
      hidden: true,
      fields: [
        defineField({ name: "tipo", type: "string" }),
        defineField({ name: "color", type: "string" }),
        defineField({ name: "fondo", type: "string" }),
      ],
    }),
  ],
  preview: {
    select: { title: "nombre", precio: "precio", media: "imagenes.0", stock: "stock", controlar: "controlarStock" },
    prepare: ({ title, precio, media, stock, controlar }) => ({
      title,
      subtitle: `$U ${precio ?? "?"}${controlar ? ` · ${stock ?? 0} en stock` : ""}`,
      media,
    }),
  },
});
