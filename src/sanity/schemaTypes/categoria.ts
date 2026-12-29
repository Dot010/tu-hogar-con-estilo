import { defineField, defineType } from "sanity";

export const categoria = defineType({
  name: "categoria",
  title: "Categoría",
  type: "document",
  fields: [
    defineField({
      name: "nombre",
      title: "Nombre",
      type: "string",
      validation: (r) => r.required().max(30),
    }),
    defineField({
      name: "slug",
      title: "Dirección (se completa sola)",
      type: "slug",
      options: { source: "nombre", maxLength: 40 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "orden",
      title: "Orden en los filtros",
      description: "Número más bajo aparece primero.",
      type: "number",
      initialValue: 10,
    }),
  ],
  orderings: [{ title: "Orden", name: "orden", by: [{ field: "orden", direction: "asc" }] }],
});
