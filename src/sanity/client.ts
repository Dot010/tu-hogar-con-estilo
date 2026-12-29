import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityConfigurado } from "./env";

/** Cliente só de leitura (useCdn: rápido e grátis). Quem escreve é a Yennifer, pelo /studio. */
export const client = sanityConfigurado
  ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" })
  : null;
