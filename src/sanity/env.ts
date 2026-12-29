/*
  Configuração do Sanity. O Project ID e o dataset não são secretos
  (aparecem no navegador), por isso começam com NEXT_PUBLIC_.
*/
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";

/** Enquanto não houver Project ID, o site usa os produtos de exemplo. */
export const sanityConfigurado = /^[a-z0-9-]+$/.test(projectId);
