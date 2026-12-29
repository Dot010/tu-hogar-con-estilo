"use client";

/*
  Configuração do painel (Sanity Studio), que abre em /studio.
  A Yennifer entra com a conta dela do Sanity (convite pelo sanity.io/manage).
*/
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { esESLocale } from "@sanity/locale-es-es";
import { dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";

export default defineConfig({
  name: "tu-hogar-con-estilo",
  title: "Tu Hogar con Estilo",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // "Ajustes" é um documento só: não aparece em "crear nuevo"
    templates: (anteriores) => anteriores.filter((t) => t.schemaType !== "ajustes"),
  },
  document: {
    actions: (anteriores, ctx) =>
      ctx.schemaType === "ajustes" ? anteriores.filter((a) => a.action !== "delete" && a.action !== "duplicate") : anteriores,
  },
  plugins: [
    structureTool({
      title: "Tienda",
      structure: (S) =>
        S.list()
          .title("Tienda")
          .items([
            S.documentTypeListItem("producto").title("Productos"),
            S.documentTypeListItem("categoria").title("Categorías"),
            S.divider(),
            S.listItem()
              .title("Ajustes de la tienda")
              .id("ajustes")
              .child(S.document().schemaType("ajustes").documentId("ajustes").title("Ajustes de la tienda")),
          ]),
    }),
    esESLocale(),
  ],
});
